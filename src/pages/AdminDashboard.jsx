import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, getDocs, addDoc, updateDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { user, role, loading, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState("");
  const [qty, setQty] = useState(1);
  const [sales, setSales] = useState([]);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
    if (!loading && role !== "admin") navigate("/");
  }, [user, role, loading, navigate]);

  useEffect(() => {
    if (role === "admin") {
      loadProducts();
      loadSales();
    }
  }, [role]);

  async function loadProducts() {
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  async function loadSales() {
    const snap = await getDocs(collection(db, "sales"));
    setSales(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  async function sell() {
    if (!selected) return alert("Select a product");
    const product = products.find(p => p.id === selected);
    if (!product) return;
    if (qty < 1) return alert("Invalid quantity");
    if (qty > product.stock) return alert("Not enough stock");

    const totalAmount = product.price * qty;

    await addDoc(collection(db, "sales"), {
      productId: selected,
      productName: product.name,
      quantity: qty,
      price: product.price,
      totalAmount,
      soldBy: user.uid,
      date: new Date(),
      status: "completed"
    });

    await updateDoc(doc(db, "products", selected), {
      stock: product.stock - qty
    });

    alert("Sale completed!");
    setQty(1);
    setSelected("");
    loadProducts();
    loadSales();
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  if (loading) return <div>Loading...</div>;
  if (!user || role !== "admin") return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold"
        >
          Logout
        </button>
      </div>

      {/* Sell Product Form */}
      <div className="bg-gray-800 p-6 rounded-xl mb-8 shadow-md">
        <h3 className="text-xl font-semibold mb-4">Sell Product</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2"
          >
            <option value="">Select product</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} — Stock: {p.stock}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            value={qty}
            onChange={e => setQty(Number(e.target.value))}
            className="w-32 bg-gray-700 text-white rounded-lg px-4 py-2"
            placeholder="Quantity"
          />

          <button
            onClick={sell}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold"
          >
            Sell
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Products</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border border-gray-700 text-white">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Name</th>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Stock</th>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Price ($)</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-600">
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{p.name}</td>
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{p.stock}</td>
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{p.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sales Table */}
      <div>
        <h3 className="text-xl font-semibold mb-4">All Sales</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border border-gray-700 text-white">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Product</th>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Qty</th>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Sold By</th>
                <th className="px-4 py-2 border-b border-gray-600 text-white">Total ($)</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s.id} className="hover:bg-gray-700">
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{s.productName}</td>
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{s.quantity}</td>
                  <td className="px-4 py-2 border-b border-gray-600 text-white">{s.soldBy}</td>
                  <td className="px-4 py-2 border-b border-gray-600 text-white">
                    {(s.totalAmount ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
