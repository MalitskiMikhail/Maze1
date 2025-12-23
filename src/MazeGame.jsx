import React, { useState, useEffect, useCallback } from 'react';
import './MazeGame.css';

// === КОНСТАНТЫ ===
const MAZE_WIDTH = 15;
const MAZE_HEIGHT = 15;

const CELL_WALL = 1;
const CELL_PATH = 0;

// === ФУНКЦИЯ ПРОЦЕДУРНОЙ ГЕНЕРАЦИИ (DFS) ===
const generateMaze = (width, height) => {
    // Убедимся, что размеры нечетные
    const h = height % 2 === 0 ? height - 1 : height;
    const w = width % 2 === 0 ? width - 1 : width;

    // Инициализация: Сетка из всех СТЕН
    const grid = Array(h).fill(0).map(() => Array(w).fill(CELL_WALL));

    // Стек для DFS
    const stack = [];

    // Начальная точка (должна быть нечетной)
    let current = { x: 1, y: 1 };
    grid[current.y][current.x] = CELL_PATH;
    stack.push(current);

    while (stack.length > 0) {
        current = stack[stack.length - 1];

        const neighbors = [];

        const directions = [
            { dx: 0, dy: -2 }, // Up
            { dx: 0, dy: 2 },  // Down
            { dx: -2, dy: 0 }, // Left
            { dx: 2, dy: 0 },  // Right
        ];

        for (const dir of directions) {
            const nx = current.x + dir.dx;
            const ny = current.y + dir.dy;

            // Проверка границ и посещенных ячеек (CELL_WALL означает "не посещена")
            if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && grid[ny][nx] === CELL_WALL) {
                neighbors.push({ x: nx, y: ny, wallX: current.x + dir.dx / 2, wallY: current.y + dir.dy / 2 });
            }
        }

        if (neighbors.length > 0) {
            // Случайный выбор
            const next = neighbors[Math.floor(Math.random() * neighbors.length)];

            // Разрушить стену между текущей и следующей ячейкой
            grid[next.wallY][next.wallX] = CELL_PATH;

            // Посетить следующую ячейку
            grid[next.y][next.x] = CELL_PATH;
            stack.push({ x: next.x, y: next.y });
        } else {
            // Бэктрекинг
            stack.pop();
        }
    }

    // Установка Старта и Финиша (как проходов)
    grid[1][1] = CELL_PATH;
    grid[h - 2][w - 2] = CELL_PATH;

    return grid;
};

// === КОМПОНЕНТ MAZEGAME ===
const MazeGame = () => {

    // Инициализация лабиринта при первом рендере
    const [maze, setMaze] = useState(() => generateMaze(MAZE_WIDTH, MAZE_HEIGHT));
    const [player, setPlayer] = useState({ x: 1, y: 1 });

    // Функция для сброса/регенерации игры
    const resetGame = useCallback(() => {
        setMaze(generateMaze(MAZE_WIDTH, MAZE_HEIGHT));
        setPlayer({ x: 1, y: 1 });
    }, []);

    // Обработчик перемещений игрока
    const handleKeyDown = useCallback((event) => {

        const finishX = MAZE_WIDTH - 2;
        const finishY = MAZE_HEIGHT - 2;

        let newX = player.x;
        let newY = player.y;

        switch (event.key) {
            case 'ArrowUp':
                newY -= 1;
                break;
            case 'ArrowDown':
                newY += 1;
                break;
            case 'ArrowLeft':
                newX -= 1;
                break;
            case 'ArrowRight':
                newX += 1;
                break;
            default:
                return;
        }

        // 1. Проверка границ
        if (newX < 0 || newX >= MAZE_WIDTH || newY < 0 || newY >= MAZE_HEIGHT) {
            return;
        }

        // 2. Проверка на СТЕНУ
        // Проверяем, что новая позиция - это не стена
        if (maze[newY][newX] === CELL_WALL) {
            return;
        }

        // 3. Проверка на ФИНИШ и РЕГЕНЕРАЦИЯ
        if (newY === finishY && newX === finishX) {
            alert('Поздравляем! Вы прошли лабиринт! Генерируем новый...');

            // Вызов функции сброса/регенерации
            setTimeout(resetGame, 100);
            return;
        }

        // 4. Обновление позиции игрока
        setPlayer({ x: newX, y: newY });

    }, [maze, player, resetGame]);

    // Настройка слушателя событий клавиатуры
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleKeyDown]);

    return (
        <div className="maze-container">
            <h1>Процедурный Лабиринт</h1>
            <div
                className="maze-grid"
                style={{
                    '--maze-cols': MAZE_WIDTH,
                    '--maze-rows': MAZE_HEIGHT,
                }}
            >
                {maze.map((row, y) => (
                    row.map((cell, x) => (
                        <div
                            key={`${x}-${y}`}
                            className={`cell 
                                ${cell === CELL_WALL ? 'wall' : 'path'} 
                                ${player.x === x && player.y === y ? 'player' : ''} 
                                ${y === MAZE_HEIGHT - 2 && x === MAZE_WIDTH - 2 ? 'finish' : ''}`
                            }
                        />
                    ))
                ))}
            </div>
            <p>Используйте **стрелки** для перемещения. Финиш: правый нижний угол.</p>
        </div>
    );
};

export default MazeGame;