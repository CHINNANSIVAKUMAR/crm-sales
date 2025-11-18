import { useEffect, useState } from "react";
import { db } from "../firebase/config";
import { collection, getDocs } from "firebase/firestore";

export default function StockAnalysis() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  return (
    <div>
      <h2>Stock Analysis</h2>

      <table border="1">
        <tr>
          <th>Name</th>
          <th>Stock</th>
          <th>Status</th>
        </tr>

        {products.map((p) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>{p.stock}</td>
            <td>{p.stock < 5 ? "Low Stock" : "OK"}</td>
          </tr>
        ))}
      </table>
    </div>
  );
}
