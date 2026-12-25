from webbrowser import get

from flask import Flask, render_template,jsonify, request,redirect
import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__,
            template_folder="../templates",
            static_folder="../static")
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.getenv("DB_PASSWORD"),
        database="foodcorner"
    )

@app.route("/")
def home():
    return render_template("index.html")
@app.route("/admin")
def admin():
    connection = get_db_connection()

    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM orders ORDER BY id DESC")
    orders = cursor.fetchall()

    cursor.close()
    connection.close()
    total_orders = len(orders)
    total_revenue = sum(order["total_price"] for order in orders)

    return render_template("admin.html", orders=orders, total_orders=total_orders,total_revenue=total_revenue)
@app.route("/delete-order/<int:order_id>", methods=["POST"])
def delete_order(order_id):

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM orders WHERE id = %s",
        (order_id,)
    )

    connection.commit()

    cursor.close()
    connection.close()

    return redirect("/admin")
@app.route("/edit-order/<int:order_id>", methods=["GET", "POST"])
def edit_order(order_id):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    if request.method == "POST":

        name = request.form["customer_name"]
        phone = request.form["phone"]
        food = request.form["food_name"]
        quantity = request.form["quantity"]
        total = request.form["total_price"]

        cursor.execute("""
            UPDATE orders
            SET customer_name=%s,
                phone=%s,
                food_name=%s,
                quantity=%s,
                total_price=%s
            WHERE id=%s
        """, (name, phone, food, quantity, total, order_id))

        connection.commit()

        cursor.close()
        connection.close()

        return redirect("/admin")

    cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
    order = cursor.fetchone()

    cursor.close()
    connection.close()

    return render_template("edit.html", order=order)
@app.route("/api/order", methods=["POST"])
def order():
    data = request.get_json()

    name = data["name"]
    phone = data["phone"]
    food = data["food"]
    quantity = data["quantity"]
    total = data["total"]

    connection = get_db_connection()
    cursor = connection.cursor()

    sql = """INSERT INTO orders
    (customer_name, phone, food_name, quantity, total_price)
    VALUES (%s, %s, %s, %s, %s)"""

    values = (name, phone, food, quantity, total)

    cursor.execute(sql, values)
    connection.commit()

    cursor.close()
    connection.close()

    return jsonify({
        "message": "Order saved successfully!"
    })
@app.route("/test-db")
def test_db():
    try:
        connection=get_db_connection()
        connection.close()
        return "Database Connected Successfully!"
    except Exception as e:
        return "Database Connection Failed: " + str(e)

if __name__ == "__main__":
    app.run(debug=True)