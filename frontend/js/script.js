(() => {
  class Authentificator {
    constructor(apiUrl) {
      this.apiUrl = apiUrl;
      this.authPopup = document.getElementById("authPopup");
      this.content = document.getElementById("content");
      this.usernameInput = document.getElementById("username");
      this.passwordInput = document.getElementById("password");
      this.loginBtn = document.getElementById("loginBtn");
      this.logoutBtn = document.getElementById("logoutBtn");
      this.errorMsg = document.getElementById("errorMsg");
  
      this.loginBtn.addEventListener("click", () => this.login());
      this.logoutBtn.addEventListener("click", () => this.logout());
  
      this.checkAuth();
    }
  
    async login() {
      const username = this.usernameInput.value;
      const password = this.passwordInput.value;
      console.log("login");
  
      try {
        const response = await fetch(`${this.apiUrl}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
  
        const result = await response.json();
  
        if (result.success) {
          localStorage.setItem("authenticated", "true");
          this.showContent();
        } else {
          this.errorMsg.textContent = result.message;
        }
      } catch (error) {
        this.errorMsg.textContent = "Помилка сервера";
      }
    }
  
    logout() {
      localStorage.removeItem("authenticated");
      location.reload();
    }
  
    checkAuth() {
      if (localStorage.getItem("authenticated") === "true") {
        this.showContent();
      }
    }
  
    showContent() {
      this.authPopup.classList.add("hidden");
      this.content.classList.remove("hidden");
      tableLoader.loadData();
    }
  }
  
  class TableLoader {
    constructor(apiUrl) {
      this.apiUrl = apiUrl;
      this.dataTable = document
        .getElementById("dataTable")
        .querySelector("tbody");
      this.filterButton = document.getElementById("filterButton");
      this.filterButton.addEventListener("click", () => this.filterData());
      this.data = [];
    }
  
    async loadData() {
      try {
        const response = await fetch(`${this.apiUrl}/data`);
        this.data = await response.json();
        this.showData(this.data);
      } catch (error) {
        console.error("Помилка завантаження даних", error);
      }
    }
  
    showData(data) {
      const transformedData = data
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map((item) => ({
          ...item,
          date: this.transformDate(item.date),
          rawDate: new Date(item.date),
        }));
  
      this.renderTable(transformedData);
    }
  
    filterData() {
      const fromDateValue = document.getElementById("fromDate").value;
      const toDateValue = document.getElementById("toDate").value;
  
      const fromDate = fromDateValue ? new Date(fromDateValue) : null;
      const toDate = toDateValue ? new Date(toDateValue) : null;
  
      if (toDate) {
        toDate.setHours(23, 59, 59, 999);
      }
  
      const filteredData = this.data
        .map((item) => ({
          ...item,
          date: this.transformDate(item.date),
          rawDate: new Date(item.date),
        }))
        .filter((item) => {
          if (fromDate && item.rawDate < fromDate) return false;
          if (toDate && item.rawDate > toDate) return false;
          return true;
        });
  
      this.renderTable(filteredData);
    }
  
    renderTable(data) {
      this.dataTable.innerHTML = "";
      data.forEach((item) => {
        const row = `<tr>
                      <td>${item._id}</td>
                      <td>${item.date}</td>
                      <td>${item.bonus}</td>
                      <td>${item.name}</td>
                  </tr>`;
        this.dataTable.innerHTML += row;
      });
    }
  
    transformDate(innerDate) {
      const operationalDate = new Date(innerDate);
  
      if (isNaN(operationalDate.getTime())) {
        return "Дата не валідна";
      }
  
      return `${String(operationalDate.getDate()).padStart(2, "0")}.${String(
        operationalDate.getMonth() + 1
      ).padStart(2, "0")}.${operationalDate.getFullYear()} ${String(
        operationalDate.getHours()
      ).padStart(2, "0")}:${String(operationalDate.getMinutes()).padStart(
        2,
        "0"
      )}`;
    }
  }

  const API_URL = "http://localhost:5000";
  const tableLoader = new TableLoader(API_URL);
  const auth = new Authentificator(API_URL);
})();