import { useState } from "react";
import { db, storage } from "../firebase/config";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function AddProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState(null);

  async function save() {
    let imageUrl = "";

    if (image) {
      const imgRef = ref(storage, "products/" + image.name);
      await uploadBytes(imgRef, image);
      imageUrl = await getDownloadURL(imgRef);
    }

    await addDoc(collection(db, "products"), {
      name,
      price: Number(price),
      stock: Number(stock),
      imageUrl,
    });

    alert("Product added!");
  }

  return (
    <div>
      <h2>Add Product</h2>

      <input placeholder="Name" onChange={(e) => setName(e.target.value)} />
      <input placeholder="Price" onChange={(e) => setPrice(e.target.value)} />
      <input placeholder="Stock" onChange={(e) => setStock(e.target.value)} />
      <input type="file" onChange={(e) => setImage(e.target.files[0])} />

      <button onClick={save}>Save</button>
    </div>
  );
}
