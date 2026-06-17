import React, { useState, useEffect } from 'react';
import { Plus, Check, X, TrendingUp, BookOpen, Zap, Trophy } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const HabitGamifier = () => {
  const [state, setState] = useState({
    xp: 0,
    level: 1,
    habits: {
      running: { name: 'Corrida', icon: '🏃', color: '#FF6B6B', days: [], logs: [] },
      pullups: { name: 'Barras Fixas', icon: '💪', color: '#4ECDC4', days: [], startDate: '2026-06-08', currentStreak: 0 },
      brushing: { name: 'Escovar Dentes', icon: '🦷', color: '#FFE66D', days: [], currentStreak: 0 },
      reading: { name: 'Leitura', icon: '📚', color: '#95E1D3', books: [], currentBook: null },
      work: { name: 'Trabalho', icon: '💼', color: '#A8E6CF', days: [] },
      studying: { name: 'Estudos', icon: '🎓', color: '#FFD3B6', days: [] },
      content: { name: 'Conteúdo Instagram', icon: '📸', color: '#FFAAA5', days: [] },
    },
    tasks: {
      scheduled: [],
      pending: []
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedHabit, setSelectedHabit] = useState(null);

  // Carregar dados do localStorage
  useEffect(() => {
    const saved = localStorage.getItem('habitGamifierState');
    if (saved) {
      try {
        setState(JSON.parse(saved));
      } catch (e) {
        console.error('Erro ao carregar dados:', e);
      }
    }
  }, []);

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem('habitGamifierState', JSON.stringify(state));
  }, [state]);

  const addXP = (amount) => {
    const newXP = state.xp + amount;
    const newLevel = Math.floor(newXP / 1000) + 1;
    setState(prev => ({ ...prev, xp: newXP, level: newLevel }));
  };

  const today = new Date().toISOString().split('T')[0];

  // Log de hábito diário
  const logHabit = (habitKey, date = today) => {
    setState(prev => {
      const updated = { ...prev };
      const habit = updated.habits[habitKey];
      
      if (!habit.days.includes(date)) {
        habit.days.push(date);
        habit.days.sort();
        
        // Calcular streak
        let streak = 0;
        let checkDate = new Date();
        while (true) {
          const dateStr = checkDate.toISOString().split('T')[0];
          if (habit.days.includes(dateStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
        habit.currentStreak = streak;
        
        addXP(50 + streak * 5);
      }
      return updated;
    });
  };

  const removeHabitLog = (habitKey, date) => {
    setState(prev => {
      const updated = { ...prev };
      updated.habits[habitKey].days = updated.habits[habitKey].days.filter(d => d !== date);
      return updated;
    });
  };

  // Seção: Dashboard Principal
  const Dashboard = () => {
    const totalHabits = Object.keys(state.habits).length;
    const daysWithActivity = Object.values(state.habits)
      .reduce((sum, h) => sum + h.days.filter(d => d === today).length, 0);
    
    const currentStreak = Math.max(...Object.values(state.habits).map(h => h.currentStreak || 0), 0);

    return (
      <div className="space-y-6">
        {/* Stats principales */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="text-3xl font-bold">{state.level}</div>
            <div className="text-sm opacity-90">Nível</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
            <div className="text-3xl font-bold">{state.xp % 1000}</div>
            <div className="text-sm opacity-90">XP Nivel</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
            <div className="text-3xl font-bold">{currentStreak}</div>
            <div className="text-sm opacity-90">Melhor Streak</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="text-3xl font-bold">{daysWithActivity}/{totalHabits}</div>
            <div className="text-sm opacity-90">Hoje Completo</div>
          </div>
        </div>

        {/* Semana atual */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={20} /> Semana Atual
          </h2>
          <WeeklyHeatmap habits={state.habits} />
        </div>

        {/* Hábitos em destaque */}
        <div className="grid md:grid-cols-2 gap-4">
          {Object.entries(state.habits).map(([key, habit]) => (
            <div
              key={key}
              onClick={() => { setSelectedHabit(key); setActiveTab('habits'); }}
              className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{habit.icon}</span>
                  <div>
                    <h3 className="font-bold text-gray-900">{habit.name}</h3>
                    <div className="text-sm text-gray-500">
                      {habit.currentStreak || 0} dias seguidos
                    </div>
                  </div>
                </div>
                <Trophy size={18} className="text-yellow-500" />
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(((habit.currentStreak || 0) / 30) * 100, 100)}%`,
                    backgroundColor: habit.color
                  }}
                ></div>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {habit.days.length} vezes total
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const WeeklyHeatmap = ({ habits }) => {
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];
    const today = new Date();
    const weekDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - today.getDay() + 1 + i);
      return d.toISOString().split('T')[0];
    });

    return (
      <div>
        <div className="grid grid-cols-7 gap-2 mb-4">
          {days.map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>
        {Object.entries(habits).map(([key, habit]) => (
          <div key={key} className="flex items-center gap-2 mb-3">
            <span className="text-lg w-8">{habit.icon}</span>
            <div className="grid grid-cols-7 gap-2 flex-1">
              {weekDates.map(date => (
                <div
                  key={date}
                  className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold cursor-pointer transition"
                  style={{
                    backgroundColor: habit.days.includes(date) ? habit.color : '#f0f0f0',
                    color: habit.days.includes(date) ? 'white' : '#999'
                  }}
                  onClick={() => {
                    if (habit.days.includes(date)) {
                      removeHabitLog(key, date);
                    } else {
                      logHabit(key, date);
                    }
                  }}
                >
                  {habit.days.includes(date) ? '✓' : '·'}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Seção: Gestão de Hábitos
  const HabitsManager = () => {
    if (!selectedHabit) {
      return (
        <div className="text-center py-12 text-gray-500">
          Selecione um hábito para gerenciar
        </div>
      );
    }

    const habit = state.habits[selectedHabit];
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const completionData = last30Days.map(date => ({
      date: new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', { month: '2-digit', day: '2-digit' }),
      completed: habit.days.includes(date) ? 1 : 0
    }));

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedHabit(null)}
          className="text-blue-600 text-sm hover:underline"
        >
          ← Voltar
        </button>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className="text-4xl">{habit.icon}</span>
                {habit.name}
              </h2>
              <p className="text-gray-600 mt-2">
                <strong>{habit.currentStreak || 0}</strong> dias seguidos • <strong>{habit.days.length}</strong> no total
              </p>
            </div>
            <button
              onClick={() => logHabit(selectedHabit)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold transition"
            >
              + Hoje
            </button>
          </div>

          {/* Gráfico de progresso */}
          <div className="mb-6">
            <h3 className="font-bold text-sm text-gray-700 mb-3">Últimos 30 dias</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} interval={4} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '4px' }}
                  formatter={(value) => [value ? 'Concluído' : 'Não concluído', 'Status']}
                />
                <Bar dataKey="completed" fill={habit.color} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Log de atividades */}
          <div>
            <h3 className="font-bold text-sm text-gray-700 mb-3">Histórico</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[...habit.days].reverse().map(date => (
                <div
                  key={date}
                  className="flex items-center justify-between bg-gray-50 p-3 rounded"
                >
                  <span className="text-sm font-medium">
                    {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </span>
                  <button
                    onClick={() => removeHabitLog(selectedHabit, date)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Seção: Leitura
  const ReadingManager = () => {
    const [newBook, setNewBook] = useState({ title: '', author: '', notes: '', insights: [], startDate: '', endDate: '' });

    const addBook = () => {
      if (newBook.title.trim()) {
        setState(prev => ({
          ...prev,
          habits: {
            ...prev.habits,
            reading: {
              ...prev.habits.reading,
              books: [...prev.habits.reading.books, { ...newBook, id: Date.now() }]
            }
          }
        }));
        setNewBook({ title: '', author: '', notes: '', insights: [], startDate: '', endDate: '' });
        addXP(100);
      }
    };

    const books = state.habits.reading.books || [];

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BookOpen size={24} /> Adicionar Livro
          </h2>
          
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Título do livro"
              value={newBook.title}
              onChange={(e) => setNewBook({...newBook, title: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded"
            />
            <input
              type="text"
              placeholder="Autor"
              value={newBook.author}
              onChange={(e) => setNewBook({...newBook, author: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={newBook.startDate}
                onChange={(e) => setNewBook({...newBook, startDate: e.target.value})}
                className="p-2 border border-gray-300 rounded text-sm"
              />
              <input
                type="date"
                value={newBook.endDate}
                onChange={(e) => setNewBook({...newBook, endDate: e.target.value})}
                className="p-2 border border-gray-300 rounded text-sm"
              />
            </div>
            <textarea
              placeholder="Anotações e insights..."
              value={newBook.notes}
              onChange={(e) => setNewBook({...newBook, notes: e.target.value})}
              rows="3"
              className="w-full p-2 border border-gray-300 rounded"
            />
            <button
              onClick={addBook}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-semibold transition"
            >
              Salvar Livro
            </button>
          </div>
        </div>

        {/* Livros registrados */}
        <div>
          <h2 className="text-lg font-bold mb-4">Livros Lidos ({books.length})</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {books.map(book => (
              <div key={book.id} className="bg-white rounded-lg p-4 border border-gray-200">
                <h3 className="font-bold text-lg text-gray-900">{book.title}</h3>
                <p className="text-sm text-gray-600">{book.author}</p>
                {book.startDate && book.endDate && (
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(book.startDate).toLocaleDateString('pt-BR')} até {new Date(book.endDate).toLocaleDateString('pt-BR')}
                  </p>
                )}
                {book.notes && (
                  <p className="text-sm text-gray-700 mt-3 p-2 bg-gray-50 rounded">
                    {book.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Seção: Tarefas
  const TasksManager = () => {
    const [newTask, setNewTask] = useState('');
    const [taskType, setTaskType] = useState('pending');

    const addTask = () => {
      if (newTask.trim()) {
        setState(prev => ({
          ...prev,
          tasks: {
            ...prev.tasks,
            [taskType]: [...prev.tasks[taskType], { id: Date.now(), text: newTask, date: today }]
          }
        }));
        setNewTask('');
      }
    };

    const completeTask = (type, id) => {
      setState(prev => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [type]: prev.tasks[type].filter(t => t.id !== id)
        }
      }));
      addXP(30);
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Zap size={24} /> Nova Tarefa
          </h2>
          
          <div className="space-y-3">
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded"
            >
              <option value="pending">⏳ Pendente (Fazer depois)</option>
              <option value="scheduled">📅 Agendada (Com data/hora)</option>
            </select>
            <input
              type="text"
              placeholder="Descrever tarefa..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              className="w-full p-2 border border-gray-300 rounded"
            />
            <button
              onClick={addTask}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold transition"
            >
              Adicionar
            </button>
          </div>
        </div>

        {/* Tarefas pendentes */}
        <div>
          <h2 className="text-lg font-bold mb-4">⏳ Pendentes ({state.tasks.pending.length})</h2>
          <div className="space-y-2">
            {state.tasks.pending.map(task => (
              <div key={task.id} className="flex items-center justify-between bg-white p-3 rounded border border-gray-200 hover:shadow-sm transition">
                <span className="text-gray-900">{task.text}</span>
                <button
                  onClick={() => completeTask('pending', task.id)}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm transition"
                >
                  ✓
                </button>
              </div>
            ))}
            {state.tasks.pending.length === 0 && (
              <p className="text-center py-6 text-gray-400">Nenhuma tarefa pendente 🎉</p>
            )}
          </div>
        </div>

        {/* Tarefas agendadas */}
        <div>
          <h2 className="text-lg font-bold mb-4">📅 Agendadas ({state.tasks.scheduled.length})</h2>
          <div className="space-y-2">
            {state.tasks.scheduled.map(task => (
              <div key={task.id} className="flex items-center justify-between bg-white p-3 rounded border border-blue-200 hover:shadow-sm transition">
                <span className="text-gray-900">{task.text}</span>
                <button
                  onClick={() => completeTask('scheduled', task.id)}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm transition"
                >
                  ✓
                </button>
              </div>
            ))}
            {state.tasks.scheduled.length === 0 && (
              <p className="text-center py-6 text-gray-400">Nenhuma tarefa agendada</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Zap className="text-yellow-500" size={32} />
            Meu Sistema de Progresso
          </h1>
          <p className="text-gray-600 text-sm mt-1">Organizando disciplina com gamificação</p>
        </div>
      </div>

      {/* Navegação */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'dashboard', label: '📊 Dashboard' },
              { id: 'habits', label: '💪 Hábitos' },
              { id: 'reading', label: '📚 Leitura' },
              { id: 'tasks', label: '✓ Tarefas' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium text-sm transition border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'habits' && <HabitsManager />}
        {activeTab === 'reading' && <ReadingManager />}
        {activeTab === 'tasks' && <TasksManager />}
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-400">
          <p>Sistema de Gamificação • XP Total: {state.xp} • Nível {state.level}</p>
        </div>
      </div>
    </div>
  );
};

export default HabitGamifier;
