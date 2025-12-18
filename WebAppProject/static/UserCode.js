async function loadOrder() {
// Wait for the network response
  const response = await fetch("/api/OrderData");
// Wait for the response body to be parsed as JSON
  const order = await response.json();

  const container = document.getElementById("order-list");
  container.innerHTML = "";

  order.forEach(p => {
    const div = document.createElement("div");
    div.textContent = `${p.OrderID}: ${p.CustomerName}, ${p.Product}, ${p.Quantity}, ${p.Price}`;
    container.appendChild(div);
  });
}
async function populateDropdown() {
      try {
        const response = await fetch('/api/OrderData/products'); 
        const options = await response.json();

        const dropdown = document.getElementById('myDropdown');

        // Clear existing options (except the default "Select an option")
        dropdown.innerHTML = '<option value="">Select an option</option>';

        // Populate dropdown with data from the database
        options.forEach(item => {
          const optionElement = document.createElement('option');
          optionElement.value = item.Product; 
          optionElement.textContent = item.Product; 
          dropdown.appendChild(optionElement);
        });
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    }
document.addEventListener('DOMContentLoaded', populateDropdown);

async function populateDropdownAdd() {
      try {
        const response = await fetch('/api/OrderData/products'); 
        const optionsAdd = await response.json();

        const dropdownAdd = document.getElementById('myDropdownAdd');

        // Clear existing options (except the default "Select an option")
        dropdownAdd.innerHTML = '<option value="">Select an option</option>';

        // Populate dropdown with data from the database
        optionsAdd.forEach(item => {
          const optionAddElement = document.createElement('option');
          optionAddElement.value = item.Product; 
          optionAddElement.textContent = item.Product; 
          dropdownAdd.appendChild(optionAddElement);
        });
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    }
document.addEventListener('DOMContentLoaded', populateDropdownAdd);

async function populateDropdownEdit() {
      try {
        const response = await fetch('/api/OrderData/products'); 
        const optionsEdit = await response.json();

        const dropdownEdit = document.getElementById('myDropdownEdit');

        // Clear existing options (except the default "Select an option")
        dropdownEdit.innerHTML = '<option value="">Select an option</option>';

        // Populate dropdown with data from the database
        optionsEdit.forEach(item => {
          const optionEditElement = document.createElement('option');
          optionEditElement.value = item.Product; 
          optionEditElement.textContent = item.Product; 
          dropdownEdit.appendChild(optionEditElement);
        });
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    }
document.addEventListener('DOMContentLoaded', populateDropdownEdit);

document.getElementById("add-form").addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const form = evt.target;
  const selectElement = document.getElementById("myDropdownAdd");
  const selectedValue = selectElement.value;
  const payload = {
    name: form.name.value,
    item: selectedValue,
    quantity: parseInt(form.quantity.value, 10),
    price: parseFloat(form.price.value)
  };

  await fetch("/api/OrderData", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  form.reset();
  await loadOrder();
});

document.getElementById("search-form").addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const form = evt.target;
  const id = form.id.value
  const response = await fetch(`/api/OrderData/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });

   if (response.status === 404) {
    alert("Please Enter a Valid ID Number.");
    form.reset();
    return;
  }

  const info = await response.json();

  const container = document.getElementById("found-list");
  container.innerHTML = "";

  const div = document.createElement("div");

  div.textContent = `${info.OrderID}: ${info.CustomerName}, ${info.Product}, ${info.Quantity}, ${info.Price}`;
  container.appendChild(div);


  form.reset();
  await loadOrder();
});



document.getElementById("search-form-item").addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const form = evt.target;

  const selectElement = document.getElementById("myDropdown");
  const selectedValue = selectElement.value;

  const response = await fetch(`/api/OrderData/product/${selectedValue}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });

   if (response.status === 404) {
    alert("Please Enter a Valid Product Name.");
    form.reset();
    return;
  }

  const info = await response.json();

  const container = document.getElementById("found-list-product");
  container.innerHTML = "";

  info.forEach(p => {
    const div = document.createElement("div");
    div.textContent = `${p.OrderID}: ${p.CustomerName}, ${p.Product}, ${p.Quantity}, ${p.Price}`;
    container.appendChild(div);
  });


  form.reset();
  await loadOrder();
});

document.getElementById("delete-form").addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const form = evt.target;
  const id = form.id.value
  const response = await fetch(`/api/OrderData/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" }
  });

  if (!response.ok) {
    alert("Please Enter a Valid ID Number.");
    form.reset();
    return;
  }
  const info = await response.json();

  if (info.status !== "deleted") {
    alert("Please Enter a Valid ID Number.");
    form.reset();
    return;
  }
  
  form.reset();
  await loadOrder();
});

document.getElementById("update-form").addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const form = evt.target;

  const id = document.getElementById("edit-id").value.trim();
  if (!id) {
    alert("Please Enter a Legal ID Number.");
    form.reset();
    return;
  }
  const response = await fetch(`/api/OrderData/${id}`);

  if (response.status === 404) {
    alert("Please Enter a Valid ID Number.");
    form.reset();
    return;
  }
  const msgDiv = document.getElementById("update-message");
  
  const order = await response.json();

  // Show the section
  document.getElementById("edit-order").style.display = "block";

  // Put ID text in header
  document.getElementById("edit-current-id").textContent = order.OrderID;

  // Prefill input boxes
  document.getElementById("edit-name").value = order.CustomerName;
  document.getElementById("myDropdownEdit").value = order.Product;
  document.getElementById("edit-quantity").value = order.Quantity;
  document.getElementById("edit-price").value = order.Price;
  form.reset();
});

document.getElementById("edit-form").addEventListener("submit", async (evt) => {
  evt.preventDefault();

  const id = document.getElementById("edit-current-id").textContent;

  const payload = {
    name: document.getElementById("edit-name").value,
    item: document.getElementById("myDropdownEdit").value,
    quantity: parseInt(document.getElementById("edit-quantity").value, 10),
    price: parseFloat(document.getElementById("edit-price").value)
  };

  const res = await fetch(`/api/OrderData/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const msgDiv = document.getElementById("edit-message");

  if (res.ok) {
    msgDiv.textContent = "Update successful!";
    msgDiv.style.color = "green";
  
    // Refresh list if you want
    if (typeof loadOrder === "function") loadOrder();
  } else {
    msgDiv.textContent = "Update failed.";
    msgDiv.style.color = "red";
  }

});

//populateDropdown();
loadOrder();
