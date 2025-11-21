import Board from './Board';

function Model({ agentName, gameData, currentMove }) {
  if (!gameData) {
    return <div className="text-red-500">No game data for {agentName}</div>;
  }

  const totalMoves = gameData.board_history?.length || 0;
  const moveIndex = Math.min(currentMove, totalMoves - 1);
  const board = gameData.board_history?.[moveIndex];
  
  return (
    <div className="flex flex-col items-center p-4">
      <div className="mb-3 text-center">
        <h3 className="font-bold text-xl mb-2 text-blue-700">{agentName}</h3>
        <div className="text-sm text-gray-700 space-y-1">
          <div>Turns: {gameData.turns} | Hits: {gameData.hits}</div>
          <div>Move: {Math.min(currentMove + 1, totalMoves)} / {totalMoves}</div>
        </div>
      </div>
      <Board board={board} />
    </div>
  );
}

export default Model;
