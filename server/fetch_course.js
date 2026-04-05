fetch('http://localhost:3001/courses/CS-101')
  .then(r => r.json())
  .then(d => {
    console.log("Keys in course:", Object.keys(d));
    if(d.modules) {
        console.log("Modules mapping:", d.modules.map(m => Object.keys(m)));
        if(d.modules[0] && d.modules[0].videoLinks) {
             console.log("Video Links array:", d.modules[0].videoLinks);
        }
    } else {
        console.log("NO MODULES");
    }
  })
  .catch(e => console.error('Error fetching:', e));
