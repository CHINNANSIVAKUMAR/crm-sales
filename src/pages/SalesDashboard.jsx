import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, getDocs, addDoc, updateDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function SalesDashboard() {
    const { user, role, loading, logout } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([]); // <-- new state for sales
    const [selected, setSelected] = useState("");
    const [qty, setQty] = useState(1);

    useEffect(() => {
        if (!loading && !user) navigate("/login");
        if (!loading && role !== "sales") navigate("/");
    }, [user, role, loading, navigate]);

    useEffect(() => {
        if (role === "sales") {
            loadProducts();
            loadSales(); // <-- load sales when dashboard mounts
        }
    }, [role]);

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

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
            date: new Date(), // Firestore converts this to Timestamp
            status: "completed"
        });

        await updateDoc(doc(db, "products", selected), {
            stock: product.stock - qty
        });

        alert("Sale completed!");
        setQty(1);
        setSelected("");
        loadProducts();
        loadSales(); // <-- refresh sales after a sale
    }

    if (loading) return <div>Loading...</div>;
    if (!user || role !== "sales") return null;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <h2 className="text-3xl font-bold mb-6">Sales Dashboard</h2>

            <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold mb-6"
            >
                Logout
            </button>

            {/* Sell Product Section */}
            <div className="bg-gray-800 p-6 rounded-xl mb-8">
                <h3 className="text-xl font-semibold mb-4">Sell Product</h3>

                <select
                    value={selected}
                    onChange={e => setSelected(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 mb-4"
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
                    className="w-32 bg-gray-700 text-white rounded-lg px-4 py-2 mb-4"
                />

                <button
                    onClick={sell}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold"
                >
                    Sell Product
                </button>
            </div>

            {/* Sales Reports Section */}
            <div className="bg-gray-800 p-6 rounded-xl">
                <h3 className="text-xl font-semibold mb-4">Sales Reports</h3>
                {sales.length === 0 ? (
                    <p>No sales yet.</p>
                ) : (
                    <table className="w-full text-left table-auto border-collapse border border-gray-700">
                        <thead>
                            <tr>
                                <th className="border border-gray-700 px-4 py-2">Product</th>
                                <th className="border border-gray-700 px-4 py-2">Quantity</th>
                                <th className="border border-gray-700 px-4 py-2">Price</th>
                                <th className="border border-gray-700 px-4 py-2">Total</th>
                                <th className="border border-gray-700 px-4 py-2">Sold By</th>
                                <th className="border border-gray-700 px-4 py-2">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map(s => (
                                <tr key={s.id}>
                                    <td className="border border-gray-700 px-4 py-2">{s.productName}</td>
                                    <td className="border border-gray-700 px-4 py-2">{s.quantity}</td>
                                    {/* FIX: Use nullish coalescing (?? 0) to ensure s.price is a number */}
                                    <td className="border border-gray-700 px-4 py-2">${(s.price ?? 0).toFixed(2)}</td>
                                    {/* FIX: Use nullish coalescing (?? 0) to ensure s.totalAmount is a number */}
                                    <td className="px-4 py-2 border-b border-gray-600 text-white">
                                        {(s.totalAmount ?? 0).toFixed(2)}
                                    </td>
                                    <td className="border border-gray-700 px-4 py-2">{s.soldBy}</td>
                                    {/* FIX: Use optional chaining (?.seconds) to safely access the Timestamp property */}
                                    <td className="border border-gray-700 px-4 py-2">{new Date(s.date?.seconds * 1000).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="mt-6">
                <a href="/reports" className="text-blue-400 hover:underline">
                    View Reports
                </a>
            </div>
        </div>
    );
}