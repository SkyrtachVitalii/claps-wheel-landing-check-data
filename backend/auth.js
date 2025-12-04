class Auth {
    constructor() {
        this.username = process.env.ADMIN_USERNAME;
        this.password = process.env.ADMIN_PASSWORD;
    }

    login(username, password) {
        if (username === this.username && password === this.password) {
            return { success: true };
        }
        return { success: false, message: "Невірний логін або пароль" };
    }
}

module.exports = new Auth();