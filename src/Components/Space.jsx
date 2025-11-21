function Space({ space }) {
  let bgColor = '#D1D5DB'; // gray
  
  if (space === 'X' || space === 'x') {
    bgColor = '#EF4444'; // red
  } else if (space === 'O' || space === 'o' || space === 'm') {
    bgColor = '#3B82F6'; // blue
  } else if (space === 'S' || space === 's') {
    bgColor = '#B91C1C'; // dark red
  } else if (space === '.') {
    bgColor = '#D1D5DB'; // gray
  }
  
  return (
    <div style={{ width: '25px', height: '25px', backgroundColor: bgColor, border: '1px solid black' }}></div>
  );
}

export default Space;
