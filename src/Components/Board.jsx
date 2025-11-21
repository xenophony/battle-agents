import Row from './Row';

function Board({ board }) {
  if (!board || !Array.isArray(board)) {
    return <div className="text-red-500">No board data</div>;
  }
  
  return (
    <div className="inline-block border-4 border-black">
      {board.map((row, i) => (
        <Row row={row} key={`row_${i}`} />
      ))}
    </div>
  );
}

export default Board;
