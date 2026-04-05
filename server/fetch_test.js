fetch('http://localhost:3001/courses')
  .then(r => r.json())
  .then(d => console.log(JSON.stringify(d, null, 2)))
  .catch(e => console.error('Error fetching:', e));
