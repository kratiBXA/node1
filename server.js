const express = require("express");
// import express from "express";
const app = express();
const {pool , testConnection} = require("./database");
const Port = process.env.PORT || 3000;

app.use(express.json());

let momo = [
    {
        "id": 1,
        "title": "veg momo",
        "price": 100
    },
    {
        "id": 2,
        "title": "paneer momo",
        "price": 150
    },
];

app.get ("/",(req, res) => {
    res.send("Welcome to the Momo API");
});


app.get("/momos", async (req, res) => {
try{
    const [rows] = await pool.query('SELECT * FROM momo');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching momo:', error.message);
    res.status(500).json({ error: 'Failed to fetch momo' });
  }
});


app.post("/momos", async (req, res) => {
  try {
    const {  name, price } = req.body;
    if ( !name || !price) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const [result] = await pool.query(
      "Insert into momo (name , price ) values (?, ?)",
      [name, price]
    );

    res.status(201).json({ message: "done" });
  } catch (error) {
    console.error("Error creating momo:", error.message);
    res.status(500).json({ error: "Failed to create momo" });
  }
});

app.put("/momos/:id", async (req, res) => {
    try{
        const { name, price } = req.body;
        const momoId = parseInt(req.params.id);

        const [existingmomo] = await pool.query("SELECT * FROM momo WHERE id = ?", [momoId]);
        if (existingmomo.length === 0) {
            return res.status(404).json({ error: "Momo not found" });
        }

        await pool.execute(
            'update momo set name =? , price =? where id = ?',
            [name || existingmomo[0].name, 
            price || existingmomo[0].price,
            momoId]
        );

        const [updatedmomo] = await pool.query("select * from momo where id = ?", [momoId]);
        res.json(updatedmomo[0]);

    } catch (error) {
        console.error("Error updating momo:", error.message);
        res.status(500).json({ error: "Failed to update momo" });
    }
});


app.get("/momos/:id", async (req, res) => {
  const momoId = parseInt(req.params.id);
  const [rows] = await pool.query("SELECT * FROM momo WHERE id = ?", [momoId]);
  if (rows.length > 0) {
    res.send(rows[0]);
  } else {
    res.status(404).send({ message: "Momo not found" });
  }
});

app.put("/momos/:id", (req, res) => {
  const momoId = parseInt(req.params.id);
  const momoItem = momo.find((m) => m.id === momoId);
  if (momoItem) {
    Object.assign(momoItem, req.body);
    res.send(momoItem);
  } else {
    res.status(404).send({ message: "Momo not found" });
  }
});

app.delete("/momos/:id", async (req, res) => {
  const momoId = parseInt(req.params.id);
  try {
    const [result] = await pool.query("DELETE FROM momo WHERE id = ?", [momoId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Momo not found" });
    }
    res.json({ message: "Momo deleted successfully" });
  } catch (error) {
    console.error("Error deleting momo:", error.message);
    res.status(500).json({ error: "Failed to delete momo" });
  }
});

app.listen(Port, testConnection(), () => {
  console.log(`Server is running on port ${Port}`);
});
