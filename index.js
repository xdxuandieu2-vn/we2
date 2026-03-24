import express from "express";
import { MongoClient } from "mongodb";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();
const app = express();
app.use(express.json());
const url = process.env.MONGO_URL; // dùng env cho deploy
const client = new MongoClient(url);

let db;

async function connectDB() {
  await client.connect();
  db = client.db("test"); // tên database
  console.log("✅ Kết nối MongoDB thành công");
}

connectDB();


// 📌 API đăng ký
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    // check rỗng
    if (!username || !password) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    // check trùng
    const userExist = await db.collection("users").findOne({ username });
    if (userExist) {
      return res.status(400).json({ message: "User đã tồn tại" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.collection("users").insertOne({
      username,
      password: hashedPassword
    });

    res.json({
      message: "Đăng ký thành công",
      userId: result.insertedId
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 📌 API đăng nhập
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await db.collection("users").findOne({ username });
    if (!user) {
      return res.status(400).json({ message: "Sai tài khoản" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Sai mật khẩu" });
    }

    res.json({
      message: "Đăng nhập thành công",
      user: {
        username: user.username
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 🚀 chạy server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});