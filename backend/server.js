const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, "data");
const ordersFile = path.join(dataDir, "orders.json");
const bookingsFile = path.join(dataDir, "bookings.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
  }

  const content = fs.readFileSync(filePath, "utf-8");

  try {
    return JSON.parse(content || "[]");
  } catch {
    return [];
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.get("/", (req, res) => {
  res.send("BrewNest Cafe Backend is running ☕");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Backend connected successfully"
  });
});

/* ORDERS */

app.post("/api/orders", (req, res) => {
  const orders = readJson(ordersFile);

  const newOrder = {
    id: Date.now(),
    customerName: req.body.customerName || "Cafe Customer",
    phone: req.body.phone || "Not provided",
    items: req.body.items || "",
    totalAmount: req.body.totalAmount || 0,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  orders.push(newOrder);
  writeJson(ordersFile, orders);

  res.status(201).json({
    message: "Order saved successfully",
    order: newOrder
  });
});

app.get("/api/orders", (req, res) => {
  const orders = readJson(ordersFile);
  res.json(orders);
});

app.delete("/api/orders/:id", (req, res) => {
  const orders = readJson(ordersFile);
  const id = Number(req.params.id);

  const updatedOrders = orders.filter(order => order.id !== id);
  writeJson(ordersFile, updatedOrders);

  res.json({
    message: "Order deleted successfully"
  });
});

/* BOOKINGS */

app.post("/api/bookings", (req, res) => {
  const bookings = readJson(bookingsFile);

  const newBooking = {
    id: Date.now(),
    name: req.body.name || "",
    phone: req.body.phone || "",
    guests: req.body.guests || "2",
    date: req.body.date || "",
    time: req.body.time || "",
    status: "Booked",
    createdAt: new Date().toISOString()
  };

  bookings.push(newBooking);
  writeJson(bookingsFile, bookings);

  res.status(201).json({
    message: "Booking saved successfully",
    booking: newBooking
  });
});

app.get("/api/bookings", (req, res) => {
  const bookings = readJson(bookingsFile);
  res.json(bookings);
});

app.delete("/api/bookings/:id", (req, res) => {
  const bookings = readJson(bookingsFile);
  const id = Number(req.params.id);

  const updatedBookings = bookings.filter(booking => booking.id !== id);
  writeJson(bookingsFile, updatedBookings);

  res.json({
    message: "Booking deleted successfully"
  });
});

app.listen(PORT, () => {
  console.log(`BrewNest Cafe backend running on http://localhost:${PORT}`);
});
