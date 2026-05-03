// 迷宫模块
const Maze = (() => {
    const MAZE_WIDTH = 15;
    const MAZE_HEIGHT = 15;
    const CELL_SIZE = 1;

    const generateMaze = (width, height) => {
        const maze = [];
        for (let y = 0; y < height; y++) {
            maze[y] = [];
            for (let x = 0; x < width; x++) {
                maze[y][x] = 1;
            }
        }

        const stack = [];
        let currentX = 1;
        let currentY = 1;
        maze[currentY][currentX] = 0;

        while (true) {
            const neighbors = [];

            if (currentX - 2 > 0 && maze[currentY][currentX - 2] === 1) {
                neighbors.push([currentX - 2, currentY]);
            }
            if (currentX + 2 < width - 1 && maze[currentY][currentX + 2] === 1) {
                neighbors.push([currentX + 2, currentY]);
            }
            if (currentY - 2 > 0 && maze[currentY - 2][currentX] === 1) {
                neighbors.push([currentX, currentY - 2]);
            }
            if (currentY + 2 < height - 1 && maze[currentY + 2][currentX] === 1) {
                neighbors.push([currentX, currentY + 2]);
            }

            if (neighbors.length > 0) {
                const nextIndex = Math.floor(Math.random() * neighbors.length);
                const [nextX, nextY] = neighbors[nextIndex];

                maze[nextY][nextX] = 0;
                maze[currentY + (nextY - currentY) / 2][currentX + (nextX - currentX) / 2] = 0;

                stack.push([currentX, currentY]);
                currentX = nextX;
                currentY = nextY;
            } else {
                if (stack.length === 0) {
                    break;
                }
                [currentX, currentY] = stack.pop();
            }
        }

        return maze;
    };

    const getStartPosition = (maze) => {
        return { x: 1, y: 1 };
    };

    const getEndPosition = (maze) => {
        const width = maze[0].length;
        const height = maze.length;
        for (let y = height - 2; y > 0; y--) {
            for (let x = width - 2; x > 0; x--) {
                if (maze[y][x] === 0) {
                    return { x, y };
                }
            }
        }
        return { x: width - 2, y: height - 2 };
    };

    const isWall = (maze, x, y) => {
        const gridX = Math.floor(x);
        const gridY = Math.floor(y);
        
        if (gridX < 0 || gridX >= maze[0].length || gridY < 0 || gridY >= maze.length) {
            return true;
        }
        
        return maze[gridY][gridX] === 1;
    };

    const checkCollision = (maze, x, y, radius = 0.3) => {
        const directions = [
            [-radius, -radius], [0, -radius], [radius, -radius],
            [-radius, 0], [0, 0], [radius, 0],
            [-radius, radius], [0, radius], [radius, radius]
        ];

        for (const [dx, dy] of directions) {
            if (isWall(maze, x + dx, y + dy)) {
                return true;
            }
        }

        return false;
    };

    const hasReachedEnd = (playerX, playerY, endX, endY, threshold = 0.5) => {
        const distance = Math.sqrt(
            Math.pow(playerX - endX - 0.5, 2) + 
            Math.pow(playerY - endY - 0.5, 2)
        );
        return distance < threshold;
    };

    return {
        MAZE_WIDTH,
        MAZE_HEIGHT,
        CELL_SIZE,
        generateMaze,
        getStartPosition,
        getEndPosition,
        isWall,
        checkCollision,
        hasReachedEnd
    };
})();
