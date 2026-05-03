// 主应用模块
document.addEventListener('DOMContentLoaded', () => {
    const pages = {
        login: document.getElementById('login-page'),
        register: document.getElementById('register-page'),
        changePassword: document.getElementById('change-password-page'),
        characterSelect: document.getElementById('character-select-page'),
        game: document.getElementById('game-page'),
        records: document.getElementById('records-page')
    };

    const winModal = document.getElementById('win-modal');

    const showPage = (pageName) => {
        Object.values(pages).forEach(page => {
            page.classList.remove('active');
        });
        if (pages[pageName]) {
            pages[pageName].classList.add('active');
        }
    };

    const showMessage = (elementId, message, isError = false) => {
        const messageElement = document.getElementById(elementId);
        if (messageElement) {
            messageElement.textContent = message;
            messageElement.className = `message ${isError ? 'error' : 'success'}`;
        }
    };

    const clearMessage = (elementId) => {
        const messageElement = document.getElementById(elementId);
        if (messageElement) {
            messageElement.textContent = '';
            messageElement.className = 'message';
        }
    };

    const renderCharacters = () => {
        const characterGrid = document.getElementById('character-grid');
        const characters = Characters.getAllCharacters();
        const selectedCharacter = Characters.getSelectedCharacter();

        characterGrid.innerHTML = '';
        characters.forEach(character => {
            const characterItem = document.createElement('div');
            characterItem.className = `character-item ${character.id === selectedCharacter.id ? 'selected' : ''}`;
            characterItem.dataset.characterId = character.id;
            characterItem.innerHTML = `
                <div class="character-icon">${character.icon}</div>
                <div class="character-name">${character.name}</div>
            `;

            characterItem.addEventListener('click', () => {
                Characters.selectCharacter(character.id);
                renderCharacters();
            });

            characterGrid.appendChild(characterItem);
        });
    };

    const renderRecords = () => {
        const recordsTbody = document.getElementById('records-tbody');
        const records = Records.getSortedRecords();

        recordsTbody.innerHTML = '';
        if (records.length === 0) {
            recordsTbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">暂无通关记录</td>
                </tr>
            `;
            return;
        }

        records.forEach((record, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${record.username}</td>
                <td>${record.character}</td>
                <td>${Records.formatTime(record.time)}</td>
                <td>${record.mazeSize}</td>
                <td>${Records.formatDate(record.date)}</td>
            `;
            recordsTbody.appendChild(row);
        });
    };

    const checkLoginStatus = () => {
        const currentUser = Auth.getCurrentUser();
        if (currentUser) {
            renderCharacters();
            showPage('characterSelect');
        } else {
            showPage('login');
        }
    };

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        const result = Auth.login(username, password);
        if (result.success) {
            showMessage('login-message', result.message, false);
            renderCharacters();
            setTimeout(() => {
                showPage('characterSelect');
                clearMessage('login-message');
            }, 1000);
        } else {
            showMessage('login-message', result.message, true);
        }
    });

    document.getElementById('show-register').addEventListener('click', () => {
        clearMessage('login-message');
        showPage('register');
    });

    document.getElementById('show-change-password').addEventListener('click', () => {
        clearMessage('login-message');
        showPage('changePassword');
    });

    document.getElementById('register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        if (password !== confirmPassword) {
            showMessage('register-message', '两次输入的密码不一致', true);
            return;
        }

        if (password.length < 4) {
            showMessage('register-message', '密码长度至少为4位', true);
            return;
        }

        const result = Auth.register(username, password);
        if (result.success) {
            showMessage('register-message', result.message, false);
            setTimeout(() => {
                showPage('login');
                clearMessage('register-message');
                document.getElementById('login-username').value = username;
            }, 1500);
        } else {
            showMessage('register-message', result.message, true);
        }
    });

    document.getElementById('show-login').addEventListener('click', () => {
        clearMessage('register-message');
        showPage('login');
    });

    document.getElementById('change-password-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('change-username').value.trim();
        const oldPassword = document.getElementById('change-old-password').value;
        const newPassword = document.getElementById('change-new-password').value;
        const confirmPassword = document.getElementById('change-confirm-password').value;

        if (newPassword !== confirmPassword) {
            showMessage('change-password-message', '两次输入的新密码不一致', true);
            return;
        }

        if (newPassword.length < 4) {
            showMessage('change-password-message', '新密码长度至少为4位', true);
            return;
        }

        const result = Auth.changePassword(username, oldPassword, newPassword);
        if (result.success) {
            showMessage('change-password-message', result.message, false);
            setTimeout(() => {
                showPage('login');
                clearMessage('change-password-message');
            }, 1500);
        } else {
            showMessage('change-password-message', result.message, true);
        }
    });

    document.getElementById('show-login-from-change').addEventListener('click', () => {
        clearMessage('change-password-message');
        showPage('login');
    });

    document.getElementById('start-game').addEventListener('click', () => {
        const container = document.getElementById('game-canvas-container');
        if (container) {
            Game.startGame(container);
            showPage('game');
        }
    });

    document.getElementById('view-records').addEventListener('click', () => {
        renderRecords();
        showPage('records');
    });

    document.getElementById('logout').addEventListener('click', () => {
        Auth.logout();
        Game.resetGame();
        showPage('login');
    });

    document.getElementById('back-to-character').addEventListener('click', () => {
        Game.resetGame();
        showPage('characterSelect');
    });

    document.getElementById('back-from-records').addEventListener('click', () => {
        showPage('characterSelect');
    });

    document.getElementById('play-again').addEventListener('click', () => {
        winModal.classList.remove('active');
        const container = document.getElementById('game-canvas-container');
        if (container) {
            Game.startGame(container);
        }
    });

    document.getElementById('back-to-menu').addEventListener('click', () => {
        winModal.classList.remove('active');
        Game.resetGame();
        showPage('characterSelect');
    });

    checkLoginStatus();
});
