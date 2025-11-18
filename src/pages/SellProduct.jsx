import { useEffect, useState } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, addDoc, doc, updateDoc } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function SellProduct() {
  const { currentUser } = useAuth(); // Get current user
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState("");
  const [qty, setQty] = useState(1);

  // Redirect to login if not logged in
  useEffect(() => {
    if (!currentUser) navigate("/login");
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser) loadProducts();
  }, [currentUser]);

  async function loadProducts() {
    try {
      const snap = await getDocs(collection(db, "products"));
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Error loading products:", err);
    }
  }

  async function sell() {
    if (!selected) {
      alert("Please select a product");
      return;
    }

    const product = products.find((p) => p.id === selected);
    if (!product || qty <= 0 || qty > product.stock) {
      alert("Invalid quantity");
      return;
    }

    const total = product.price * qty;

    try {
      // Store sale under current user's subcollection
      const userSalesRef = collection(db, "sales", currentUser.uid, "userSales");

      await addDoc(userSalesRef, {
        productId: selected,
        productName: product.name,
        quantity: qty,
        totalAmount: total,
        timestamp: new Date(),
      });

      // Update stock
      await updateDoc(doc(db, "products", selected), {
        stock: product.stock - qty,
      });

      alert("Sale recorded successfully!");
      window.print(); // Print invoice
      setQty(1);
      setSelected("");
      loadProducts(); // Refresh stock
    } catch (err) {
      console.error("Error selling product:", err);
      alert("Error selling product");
    }
  }

  if (!currentUser) return <div>Loading user info...</div>;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h2 className="text-3xl font-bold mb-6">Sell Product</h2>

        {/* Product Select */}
        <div className="bg-[#1E293B] p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Select Product</h3>
          <select
            onChange={(e) => setSelected(e.target.value)}
            value={selected}
            className="w-full bg-[#0F172A] text-white rounded-md px-4 py-2 outline-none border border-gray-600"
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} - Stock: {p.stock}
              </option>
            ))}
          </select>
        </div>

        {/* Quantity */}
        <div className="bg-[#1E293B] p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Quantity</h3>
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="w-32 bg-[#0F172A] text-white rounded-md px-4 py-2 outline-none border border-gray-600"
          />
        </div>

        {/* Summary */}
        {selected && (
          <div className="bg-[#1E293B] p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold mb-4">Summary</h3>
            <div className="space-y-2 text-gray-300">
              <p>
                Product:{" "}
                <span className="text-white">
                  {products.find((p) => p.id === selected)?.name}
                </span>
              </p>
              <p>
                Quantity: <span className="text-white">{qty}</span>
              </p>
              <p>
                Total:{" "}
                <span className="text-green-400 font-bold">
                  $
                  {(
                    products.find((p) => p.id === selected)?.price * qty || 0
                  ).toFixed(2)}
                </span>
              </p>
            </div>
          </div>
        )}

        <div className="text-right">
          <button
            onClick={sell}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold"
          >
            Sell & Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
