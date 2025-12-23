import MazeGame from './MazeGame';

function App() {
  // Весь компонент App теперь просто возвращает MazeGame
  return (
      <div className="App">
        <MazeGame />
      </div>
  );
}

export default App; // Экспортируйте App, чтобы index.js мог его использовать