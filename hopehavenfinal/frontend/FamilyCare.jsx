import { useState, useEffect } from 'react';

export default function FamilyCare() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    // Fetches from your ChildController
    fetch('http://localhost:8080/api/children')
      .then(res => res.json())
      .then(data => {
        // Only show kids who have a family care status
        const familyRecords = data.filter(child => child.familyCareStatus);
        setRecords(familyRecords);
      });
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Family care</h2>
          <p>Log transitions and schedule aftercare.</p>
        </div>
        <button style={{ background: '#F8B4C4', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
          + Add family care record
        </button>
      </div>

      <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '8px', marginTop: '20px' }}>
        <div style={{ padding: '15px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between' }}>
          <input type="text" placeholder="Filter family care..." style={{ padding: '8px', width: '300px', borderRadius: '4px', border: '1px solid #ccc' }} />
          <span>{records.length} records</span>
        </div>

        {records.map(record => (
          <div key={record.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', borderBottom: '1px solid #E5E7EB' }}>
            <div>
              <h4 style={{ margin: 0 }}>{record.name} · {record.familyCareStatus}</h4>
              <p style={{ margin: 0, color: '#666' }}>{record.admissionDate || 'Date recorded'}</p>
            </div>
            <div>
              <span style={{ background: '#E9D5FF', padding: '5px 10px', borderRadius: '15px', fontSize: '12px', marginRight: '10px' }}>
                Transition recorded
              </span>
              <button style={{ border: '1px solid #ccc', background: 'white', padding: '5px 15px', borderRadius: '4px', cursor: 'pointer' }}>
                Open
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}