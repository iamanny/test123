const App = () => {
  const [text, setText] = React.useState(null);
  const [inputTags, setInputTags] = React.useState([]);
  const [solutionTags, setSolutionTags] = React.useState([]);
  const [resultTags, setResultTags] = React.useState([]);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState(null);
  const savedDataRef = React.useRef([]);
  const entryCounter = React.useRef(1);

  const fetchData = async () => {
    try {
      setSaved(false);
      const response = await fetch('http://89.108.99.73/testapi/tb');
      const data = await response.json();
      setText(data);
      setInputTags([]);
      setSolutionTags([]);
      setResultTags([]);
    } catch (err) {
      setError('Ошибка загрузки данных');
    }
  };

  React.useEffect(() => { fetchData(); }, []);

  const downloadJSON = () => {
    const dataStr = JSON.stringify(savedDataRef.current, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'разметка_текстов.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    const newEntry = {
      id: `${text.id || 'local'}_${entryCounter.current++}`,
      originalId: text.id || 'none',
      originalText: text.text,
      inputTags,
      solutionTags,
      resultTags
    };

    savedDataRef.current = [...savedDataRef.current, newEntry];
    downloadJSON();
    setSaved(true);
    setTimeout(fetchData, 1500);
  };

  const TagInput = ({ tags, setTags, placeholder }) => {
    const [inputValue, setInputValue] = React.useState('');

    const addTag = () => {
      if (inputValue.trim() && !tags.includes(inputValue.trim())) {
        setTags([...tags, inputValue.trim()]);
        setInputValue('');
      }
    };

    return (
      <div className="tag-input">
        <div className="tags-list">
          {tags.map((tag, i) => (
            <span key={i} className="tag">
              {tag}
              <button onClick={() => setTags(tags.filter(t => t !== tag))}>×</button>
            </span>
          ))}
        </div>
        <div className="input-container">
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTag()}
            placeholder={placeholder}
          />
          <button className="add-btn" onClick={addTag}>+</button>
        </div>
      </div>
    );
  };

  if (error) return <div className="error">{error}</div>;
  if (!text) return <div className="loading">Загрузка...</div>;

  return (
    <div className="app">
      <h1>Инструмент разметки</h1>
      <div className="text">{text.text}</div>

      <div className="section">
        <h3>Входные условия</h3>
        <TagInput 
          tags={inputTags} 
          setTags={setInputTags} 
          placeholder="Кофейня, низкая маржинальность" 
        />
      </div>

      <div className="section">
        <h3>Решения</h3>
        <TagInput 
          tags={solutionTags} 
          setTags={setSolutionTags} 
          placeholder="Премиум-кофе, ценообразование" 
        />
      </div>

      <div className="section">
        <h3>Результат</h3>
        <TagInput 
          tags={resultTags} 
          setTags={setResultTags} 
          placeholder="Рост маржинальности" 
        />
      </div>

      <button 
        className="save-btn"
        onClick={handleSave}
        disabled={!inputTags.length || !solutionTags.length || !resultTags.length}
      >
        Сохранить
      </button>

      {saved && <div className="saved">Сохранено!</div>}
    </div>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));         