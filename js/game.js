// 游戏模块
const Game = (() => {
    let scene, camera, renderer;
    let maze, startPos, endPos;
    let player, playerGroup;
    let gameActive = false;
    let startTime, gameInterval;
    let keys = {};
    let playerAngle = 0;
    let playerSpeed = 0.05;
    let rotationSpeed = 0.03;
    let animationId;

    const init = (container) => {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87CEEB);
        scene.fog = new THREE.Fog(0x87CEEB, 10, 50);

        const width = container.clientWidth;
        const height = container.clientHeight;

        camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.set(0, 10, 0);
        camera.lookAt(0, 0, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 100;
        directionalLight.shadow.camera.left = -30;
        directionalLight.shadow.camera.right = 30;
        directionalLight.shadow.camera.top = 30;
        directionalLight.shadow.camera.bottom = -30;
        scene.add(directionalLight);

        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            keys[e.code] = false;
        });

        const resize = () => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', resize);

        return { scene, camera, renderer };
    };

    const createMazeWalls = () => {
        const wallGeometry = new THREE.BoxGeometry(1, 2, 1);
        const wallMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x228B22,
            transparent: true,
            opacity: 0.9
        });

        for (let y = 0; y < maze.length; y++) {
            for (let x = 0; x < maze[0].length; x++) {
                if (maze[y][x] === 1) {
                    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
                    wall.position.set(
                        x - Maze.MAZE_WIDTH / 2 + 0.5,
                        1,
                        y - Maze.MAZE_HEIGHT / 2 + 0.5
                    );
                    wall.castShadow = true;
                    wall.receiveShadow = true;
                    scene.add(wall);

                    const bushGeometry = new THREE.SphereGeometry(0.6, 8, 6);
                    const bushMaterial = new THREE.MeshLambertMaterial({ 
                        color: 0x32CD32 
                    });
                    const bush = new THREE.Mesh(bushGeometry, bushMaterial);
                    bush.position.set(
                        wall.position.x,
                        2,
                        wall.position.z
                    );
                    bush.castShadow = true;
                    scene.add(bush);
                }
            }
        }
    };

    const createGround = () => {
        const groundGeometry = new THREE.PlaneGeometry(Maze.MAZE_WIDTH * 2, Maze.MAZE_HEIGHT * 2);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x90EE90 
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0;
        ground.receiveShadow = true;
        scene.add(ground);

        for (let i = 0; i < 50; i++) {
            const flowerGeometry = new THREE.SphereGeometry(0.1, 8, 6);
            const flowerColors = [0xFF69B4, 0xFFD700, 0xFF6347, 0x9370DB, 0x00CED1];
            const flowerMaterial = new THREE.MeshLambertMaterial({ 
                color: flowerColors[Math.floor(Math.random() * flowerColors.length)]
            });
            const flower = new THREE.Mesh(flowerGeometry, flowerMaterial);
            
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * Maze.MAZE_WIDTH * 0.8;
            flower.position.set(
                Math.cos(angle) * radius,
                0.1,
                Math.sin(angle) * radius
            );
            scene.add(flower);
        }
    };

    const createStartEndMarkers = () => {
        const startGeometry = new THREE.BoxGeometry(0.9, 0.1, 0.9);
        const startMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x00FF00,
            transparent: true,
            opacity: 0.7
        });
        const startMarker = new THREE.Mesh(startGeometry, startMaterial);
        startMarker.position.set(
            startPos.x - Maze.MAZE_WIDTH / 2 + 0.5,
            0.05,
            startPos.y - Maze.MAZE_HEIGHT / 2 + 0.5
        );
        scene.add(startMarker);

        const endGeometry = new THREE.BoxGeometry(0.9, 0.1, 0.9);
        const endMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFF0000,
            transparent: true,
            opacity: 0.7
        });
        const endMarker = new THREE.Mesh(endGeometry, endMaterial);
        endMarker.position.set(
            endPos.x - Maze.MAZE_WIDTH / 2 + 0.5,
            0.05,
            endPos.y - Maze.MAZE_HEIGHT / 2 + 0.5
        );
        scene.add(endMarker);

        const trophyGeometry = new THREE.ConeGeometry(0.3, 0.6, 8);
        const trophyMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFFD700 
        });
        const trophy = new THREE.Mesh(trophyGeometry, trophyMaterial);
        trophy.position.set(
            endPos.x - Maze.MAZE_WIDTH / 2 + 0.5,
            0.5,
            endPos.y - Maze.MAZE_HEIGHT / 2 + 0.5
        );
        trophy.castShadow = true;
        scene.add(trophy);
    };

    const createPlayer = () => {
        const character = Characters.getSelectedCharacter();
        
        playerGroup = new THREE.Group();
        
        let body;
        try {
            const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.5, 8, 16);
            const bodyMaterial = new THREE.MeshLambertMaterial({ 
                color: character.color 
            });
            body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        } catch (e) {
            console.log('CapsuleGeometry not available, using alternative');
            const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16);
            const bodyMaterial = new THREE.MeshLambertMaterial({ 
                color: character.color 
            });
            body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        }
        
        body.position.y = 0.55;
        body.castShadow = true;
        playerGroup.add(body);

        const headGeometry = new THREE.SphereGeometry(0.35, 16, 16);
        const headMaterial = new THREE.MeshLambertMaterial({ 
            color: character.color 
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.2;
        head.castShadow = true;
        playerGroup.add(head);

        const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        const eyeMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.12, 1.25, 0.25);
        playerGroup.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.12, 1.25, 0.25);
        playerGroup.add(rightEye);

        player = {
            x: startPos.x + 0.5,
            y: startPos.y + 0.5,
            group: playerGroup
        };

        playerGroup.position.set(
            player.x - Maze.MAZE_WIDTH / 2,
            0,
            player.y - Maze.MAZE_HEIGHT / 2
        );

        scene.add(playerGroup);
    };

    const updatePlayerPosition = () => {
        if (!gameActive) return;

        let dx = 0;
        let dz = 0;

        if (keys['ArrowLeft']) {
            playerAngle += rotationSpeed;
        }
        if (keys['ArrowRight']) {
            playerAngle -= rotationSpeed;
        }

        if (keys['ArrowUp']) {
            dx = Math.sin(playerAngle) * playerSpeed;
            dz = Math.cos(playerAngle) * playerSpeed;
        }
        if (keys['ArrowDown']) {
            dx = -Math.sin(playerAngle) * playerSpeed;
            dz = -Math.cos(playerAngle) * playerSpeed;
        }

        const newX = player.x + dx;
        const newY = player.y + dz;

        if (!Maze.checkCollision(maze, newX, player.y)) {
            player.x = newX;
        }
        if (!Maze.checkCollision(maze, player.x, newY)) {
            player.y = newY;
        }

        playerGroup.position.set(
            player.x - Maze.MAZE_WIDTH / 2,
            0,
            player.y - Maze.MAZE_HEIGHT / 2
        );

        playerGroup.rotation.y = playerAngle;

        const cameraOffset = {
            x: Math.sin(playerAngle) * 8,
            y: 6,
            z: Math.cos(playerAngle) * 8
        };

        camera.position.set(
            playerGroup.position.x - cameraOffset.x,
            playerGroup.position.y + cameraOffset.y,
            playerGroup.position.z - cameraOffset.z
        );
        camera.lookAt(
            playerGroup.position.x,
            playerGroup.position.y + 1,
            playerGroup.position.z
        );

        if (Maze.hasReachedEnd(player.x, player.y, endPos.x, endPos.y)) {
            endGame(true);
        }
    };

    const animate = () => {
        animationId = requestAnimationFrame(animate);
        updatePlayerPosition();
        renderer.render(scene, camera);
    };

    const startGame = (container) => {
        maze = Maze.generateMaze(Maze.MAZE_WIDTH, Maze.MAZE_HEIGHT);
        startPos = Maze.getStartPosition(maze);
        endPos = Maze.getEndPosition(maze);

        if (scene) {
            while (scene.children.length > 0) {
                scene.remove(scene.children[0]);
            }
        }

        init(container);
        createGround();
        createMazeWalls();
        createStartEndMarkers();
        createPlayer();

        playerAngle = 0;
        gameActive = true;
        startTime = Date.now();

        updateGameTime();
        gameInterval = setInterval(updateGameTime, 1000);

        animate();
    };

    const updateGameTime = () => {
        if (!gameActive) return;
        
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        
        const timeElement = document.getElementById('game-time');
        if (timeElement) {
            timeElement.textContent = `时间: ${minutes}:${seconds}`;
        }
    };

    const getGameTime = () => {
        return Math.floor((Date.now() - startTime) / 1000);
    };

    const endGame = (won) => {
        gameActive = false;
        
        if (gameInterval) {
            clearInterval(gameInterval);
            gameInterval = null;
        }

        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        if (won) {
            const elapsedTime = getGameTime();
            const minutes = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
            const seconds = (elapsedTime % 60).toString().padStart(2, '0');
            
            const winTimeElement = document.getElementById('win-time');
            if (winTimeElement) {
                winTimeElement.textContent = `你的用时: ${minutes}:${seconds}`;
            }

            const currentUser = Auth.getCurrentUser();
            if (currentUser) {
                Records.addRecord({
                    username: currentUser.username,
                    character: Characters.getSelectedCharacter().name,
                    time: elapsedTime,
                    mazeSize: `${Maze.MAZE_WIDTH}x${Maze.MAZE_HEIGHT}`,
                    date: new Date().toISOString()
                });
            }

            const winModal = document.getElementById('win-modal');
            if (winModal) {
                winModal.classList.add('active');
            }
        }
    };

    const resetGame = () => {
        if (gameInterval) {
            clearInterval(gameInterval);
            gameInterval = null;
        }

        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        gameActive = false;
        keys = {};
    };

    return {
        startGame,
        endGame,
        resetGame,
        getGameTime
    };
})();
