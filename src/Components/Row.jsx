import Space from './Space';

function Row({ row }) {
  return (
    <div className="flex">
      {row.map((space, i) => {
        return <Space space={space} key={"space_" + i} />;
      })}
    </div>
  );
}

export default Row;
