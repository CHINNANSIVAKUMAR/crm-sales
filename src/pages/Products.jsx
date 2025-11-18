import { useEffect, useState } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  async function removeProduct(id) {
    await deleteDoc(doc(db, "products", id));
    loadProducts();
  }

  return (
    <div>
      <h2>Products</h2>
      <Link to="/products/add">Add Product</Link>

      <table border="1">
        <tr>
          <th>Name</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>

        {products.map((p) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>{p.price}</td>
            <td>{p.stock}</td>
            <td>
              <Link to={`/products/edit/${p.id}`}>Edit</Link> |
              <button onClick={() => removeProduct(p.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </table>
    </div>
  );
}
