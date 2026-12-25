alert("Welcome to Food Corner!");

let cart = [];

function addToCart(button) {

    let foodCard = button.parentElement;

    let name = foodCard.dataset.name;
    let price = Number(foodCard.dataset.price);

    let quantity = Number(
        foodCard.querySelector(".quantity").value
    );

    if (quantity < 1 || !Number.isInteger(quantity)) {
        alert("Please enter a valid quantity!");
        return;
    }

    let existingFood = cart.find(item => item.name === name);

    if (existingFood) {
        existingFood.quantity += quantity;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: quantity
        });
    }

    displayCart();

}

function displayCart() {

    let output = "";

    cart.forEach(function(item) {

        let amount = item.price * item.quantity;

        output += `
            <p>
                ${item.name} × ${item.quantity} = ₹${amount}

                <button onclick="updateQuantity('${item.name}', 1)">
                    +
                </button>

                <button onclick="updateQuantity('${item.name}', -1)">
                    -
                </button>

                <button onclick="removeFood('${item.name}')">
                    Remove
                </button>
            </p>
        `;

    });

    document.getElementById("cartItems").innerHTML =
        output || "Your cart is empty.";
}
function updateQuantity(foodName, change) {

    let item = cart.find(function(food) {
        return food.name === foodName;
    });

    if (item) {
        item.quantity += change;

        if (item.quantity < 1) {
            removeFood(foodName);
            return;
        }
    }

    displayCart();
    calculateTotal();
}
function calculateTotal() {

    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    document.getElementById("grandTotal").innerHTML =
        "Grand Total: ₹" + total;

}

document.getElementById("orderBtn").onclick = function() {
    document.getElementById("message").innerHTML =
        "Your order is received!";
};
function removeFood(foodName) {

    cart = cart.filter(function(item) {
        return item.name !== foodName;
    });

    displayCart();
    calculateTotal();

}
document.getElementById("orderForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.getElementById("customerName").value;
    let phone = document.getElementById("phone").value;

    if (!/^\d{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number!");
        return;
    }

    if (cart.length === 0) {
        alert("Please add food to your cart!");
        return;
    }

    let foodNames = cart.map(item => item.name).join(", ");
    let quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    fetch("/api/order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: name,
            phone: phone,
            food: foodNames,
            quantity: quantity,
            total: total
        })
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById("orderMessage").innerHTML = data.message;
    })
    .catch(error => {
        alert("Something went wrong!");
        console.log(error);
    });

});
function getMessage() {
    fetch("/api/message")
        .then(response => response.json())
        .then(data => {
            document.getElementById("backendMessage").innerHTML =
                data.message;
        });
}
function sendOrder() {
    let customerName = document.getElementById("customerName").value;

    fetch("/api/order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: customerName
        })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
    });
}