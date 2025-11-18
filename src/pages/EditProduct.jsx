import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { db, storage } from "../firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function EditProduct() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const snap = await getDoc(doc(db, "products", id));
    setProduct(snap.data());
  }

  async function updateProduct() {
    let imageUrl = product.imageUrl;

    if (image) {
      const imgRef = ref(storage, "products/" + image.name);
      await uploadBytes(imgRef, image);
      imageUrl = await getDownloadURL(imgRef);
    }

    await updateDoc(doc(db, "products", id), {
      ...product,
      imageUrl,
    });

    alert("Updated!");
  }

  if (!product) return <p>Loading...</p>;

  return (
    <div>
      <h2>Edit Product</h2>

      <input
        value={product.name}
        onChange={(e) => setProduct({ ...product, name: e.target.value })}
      />
      <input
        value={product.price}
        onChange={(e) => setProduct({ ...product, price: e.target.value })}
      />
      <input
        value={product.stock}
        onChange={(e) => setProduct({ ...product, stock: e.target.value })}
      />

      <input type="file" onChange={(e) => setImage(e.target.files[0])} />

      <button onClick={updateProduct}>Save</button>
    </div>
  );
}
