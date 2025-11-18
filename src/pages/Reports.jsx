import { useEffect, useState } from "react";
import { db } from "../firebase/config";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

export default function Reports() {
  const { currentUser } = useAuth();
  const [sales, setSales] = useState([]);

  useEffect(() => {
    if (!currentUser) return;

    // Reference to the user's sales subcollection
    const userSalesRef = collection(db, "sales", currentUser.uid, "userSales");

    // Query ordered by timestamp descending
    const q = query(userSalesRef, orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe(); // Cleanup listener
  }, [currentUser]);

  if (!currentUser) return <div>Loading user info...</div>;

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">My Sales Reports</h2>
      {sales.length === 0 ? (
        <p>No sales yet.</p>
      ) : (
        <table className="min-w-full bg-[#1E293B] text-white rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-[#0F172A] text-left">
              <th className="px-4 py-2">Product</th>
              <th className="px-4 py-2">Qty</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.id} className="border-b border-gray-700">
                <td className="px-4 py-2">{s.productName}</td>
                <td className="px-4 py-2">{s.quantity}</td>
                <td className="px-4 py-2">${s.totalAmount.toFixed(2)}</td>
                <td className="px-4 py-2">{s.timestamp.toDate().toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
