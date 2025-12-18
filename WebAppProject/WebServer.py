from flask import Flask, request, jsonify, render_template
import sqlite3
from contextlib import closing


load_smallData = "SmallData.sqlite3"
load_bigData = "LargeData.sqlite3"

app = Flask(__name__)

def get_db_connection():
    conn = sqlite3.connect(load_bigData)
    conn.row_factory = sqlite3.Row 
    return conn

@app.route("/")
def index():
    return render_template("index.html")

# Basic READ (lookup)
@app.route("/api/OrderData", methods=["GET"])
def list_order():
    with closing(get_db_connection()) as conn:
        rows = conn.execute("SELECT * FROM OrderData").fetchall()
    return jsonify([dict(r) for r in rows])

@app.route("/api/OrderData/products", methods=["GET"])
def get_products():
    with closing(get_db_connection()) as conn:
        rows = conn.execute("SELECT DISTINCT Product FROM OrderData").fetchall()
    print([dict(r) for r in rows])
    return jsonify([dict(r) for r in rows])

# READ one by id
@app.route("/api/OrderData/<int:order_id>", methods=["GET"])
def get_order(order_id):
    with closing(get_db_connection()) as conn:
        row = conn.execute(
            "SELECT * FROM OrderData WHERE OrderID = ?",
            (order_id,)
        ).fetchone()
    if row is None:
        return jsonify({"error": "not found"}), 404
    return jsonify(dict(row))

# READ all by Product
@app.route("/api/OrderData/product/<string:product>", methods=["GET"])
def get_product_orders(product):
    with closing(get_db_connection()) as conn:
        rows = conn.execute(
            "SELECT * FROM OrderData WHERE Product = ?",
            (product,)
        ).fetchall()
    if not rows:
        return jsonify({"error": "not found"}), 404
    return jsonify([dict(r) for r in rows])

# CREATE (insert)
@app.route("/api/OrderData", methods=["POST"])
def create_order():
    data = request.get_json()
    name = data.get("name")
    item = data.get("item")
    quantity = data.get("quantity")
    price = data.get("price")
    with closing(get_db_connection()) as conn:
        cur = conn.execute(
            "INSERT INTO OrderData (CustomerName, Product, Quantity, Price) VALUES (?, ?, ?, ?)",
            (name, item, quantity, price)
        )
        conn.commit()
        new_id = cur.lastrowid
    return jsonify({"OrderID": new_id}), 201

# UPDATE
@app.route("/api/OrderData/<int:order_id>", methods=["PUT"])
def update_order(order_id):
    data = request.get_json()
    print("Received JSON:", data)
    name = data.get("name")
    item = data.get("item")
    quantity = data.get("quantity")
    price = data.get("price")
    with closing(get_db_connection()) as conn:
        conn.execute(
            "UPDATE OrderData SET CustomerName = ?, Product = ?, Quantity = ?, Price = ? WHERE OrderID = ?",
            (name, item, quantity, price, order_id)
        )
        conn.commit()
    return jsonify({"status": "ok"})

# DELETE
@app.route("/api/OrderData/<int:order_id>", methods=["DELETE"])
def delete_order(order_id):
    with closing(get_db_connection()) as conn:
        conn.execute("DELETE FROM OrderData WHERE OrderID = ?", (order_id,))
        conn.commit()
    return jsonify({"status": "deleted"})

if __name__ == "__main__":
    app.run(debug=True)  # runs on http://127.0.0.1:5000
