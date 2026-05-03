// 用户认证模块
const Auth = (() => {
    const USERS_KEY = 'garden_maze_users';
    const CURRENT_USER_KEY = 'garden_maze_current_user';

    const getUsers = () => {
        const users = localStorage.getItem(USERS_KEY);
        return users ? JSON.parse(users) : [];
    };

    const saveUsers = (users) => {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    };

    const register = (username, password) => {
        const users = getUsers();
        
        if (users.find(user => user.username === username)) {
            return { success: false, message: '用户名已存在' };
        }

        const newUser = {
            username,
            password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);
        
        return { success: true, message: '注册成功！' };
    };

    const login = (username, password) => {
        const users = getUsers();
        const user = users.find(user => user.username === username);

        if (!user) {
            return { success: false, message: '用户不存在' };
        }

        if (user.password !== password) {
            return { success: false, message: '密码错误' };
        }

        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ username }));
        return { success: true, message: '登录成功！' };
    };

    const changePassword = (username, oldPassword, newPassword) => {
        const users = getUsers();
        const userIndex = users.findIndex(user => user.username === username);

        if (userIndex === -1) {
            return { success: false, message: '用户不存在' };
        }

        if (users[userIndex].password !== oldPassword) {
            return { success: false, message: '原密码错误' };
        }

        users[userIndex].password = newPassword;
        saveUsers(users);
        
        return { success: true, message: '密码修改成功！' };
    };

    const getCurrentUser = () => {
        const user = localStorage.getItem(CURRENT_USER_KEY);
        return user ? JSON.parse(user) : null;
    };

    const logout = () => {
        localStorage.removeItem(CURRENT_USER_KEY);
    };

    return {
        register,
        login,
        changePassword,
        getCurrentUser,
        logout
    };
})();
