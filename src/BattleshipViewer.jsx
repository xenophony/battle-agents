import { useState, useEffect } from 'react';
import Model from './Components/Model';

const BattleshipViewer = () => {
  const [games, setGames] = useState([]);
  const [llmData, setLlmData] = useState(null);
  const [currentGameIndex, setCurrentGameIndex] = useState(0);
  const [currentMove, setCurrentMove] = useState(0);
  const [maxMoves, setMaxMoves] = useState(0);
  const [activeTab, setActiveTab] = useState('all-games');

  useEffect(() => {
    const loadGames = async () => {
      const gameFiles = [
        'game_boards_20251121_154928.json',
        'game_boards_20251121_155021.json',
        'game_boards_20251121_155025.json',
        'game_boards_20251121_155029.json',
        'game_boards_20251121_155033.json',
        'game_boards_20251121_155037.json',
        'game_boards_20251121_155042.json',
        'game_boards_20251121_155046.json',
        'game_boards_20251121_155050.json',
        'game_boards_20251121_155054.json',
        'game_boards_20251121_155057.json',
      ];

      const loadedGames = await Promise.all(
        gameFiles.map(async (file) => {
          try {
            const response = await fetch(`/games/${file}`);
            const data = await response.json();
            return { filename: file, data };
          } catch (error) {
            console.error(`Error loading ${file}:`, error);
            return null;
          }
        })
      );

      const validGames = loadedGames.filter(g => g !== null);
      setGames(validGames);

      // Find the maximum number of moves for first game
      if (validGames.length > 0) {
        const max = Math.max(...Object.keys(validGames[0].data).map(agent => 
          validGames[0].data[agent].board_history?.length || 0
        ));
        setMaxMoves(max);
      }

      // Load LLM reasoning
      try {
        const llmResponse = await fetch('/games/llm_reasoning_20251121_154928.json');
        const llmJson = await llmResponse.json();
        setLlmData(llmJson);
      } catch (error) {
        console.error('Error loading LLM reasoning:', error);
      }
    };

    loadGames();
  }, []);

  // Auto-play through moves
  useEffect(() => {
    const delay = activeTab === 'deepseek-reasoning' ? 5000 : 300;
    
    if (games.length > 0 && currentMove < maxMoves - 1) {
      const timer = setTimeout(() => {
        setCurrentMove(prev => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    } else if (currentMove >= maxMoves - 1 && currentGameIndex < games.length - 1 && activeTab === 'all-games') {
      // Move to next game after a short delay (only for all-games tab)
      const timer = setTimeout(() => {
        setCurrentGameIndex(prev => prev + 1);
        setCurrentMove(0);
        // Update max moves for new game
        const newGame = games[currentGameIndex + 1];
        if (newGame) {
          const max = Math.max(...Object.keys(newGame.data).map(agent => 
            newGame.data[agent].board_history?.length || 0
          ));
          setMaxMoves(max);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentMove, games.length, maxMoves, currentGameIndex, games, activeTab]);

  if (games.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-2xl font-semibold">Loading games...</div>
      </div>
    );
  }

  const currentGame = games[currentGameIndex];
  const allAgents = Object.keys(currentGame.data);

  const renderAllGamesTab = () => (
    <>
      {/* Controls */}
      <div className="flex justify-center gap-4 mb-6">
        <button
          onClick={() => {
            if (currentGameIndex < games.length - 1) {
              setCurrentGameIndex(prev => prev + 1);
              setCurrentMove(0);
              const newGame = games[currentGameIndex + 1];
              if (newGame) {
                const max = Math.max(...Object.keys(newGame.data).map(agent => 
                  newGame.data[agent].board_history?.length || 0
                ));
                setMaxMoves(max);
              }
            }
          }}
          disabled={currentGameIndex >= games.length - 1}
          className="px-6 py-2 bg-blue-500 text-white rounded font-semibold hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Skip to Next Game →
        </button>
      </div>

      {/* Color Key */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6 max-w-md mx-auto">
        <h3 className="font-bold text-center mb-3">Color Key</h3>
        <div className="flex justify-around items-center text-sm">
          <div className="flex items-center gap-2">
            <div style={{ width: '25px', height: '25px', backgroundColor: '#D1D5DB', border: '1px solid black' }}></div>
            <span>Empty</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: '25px', height: '25px', backgroundColor: '#3B82F6', border: '1px solid black' }}></div>
            <span>Miss</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: '25px', height: '25px', backgroundColor: '#EF4444', border: '1px solid black' }}></div>
            <span>Hit</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: '25px', height: '25px', backgroundColor: '#B91C1C', border: '1px solid black' }}></div>
            <span>Sunk</span>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-wrap gap-8 justify-center">
          {allAgents.map((agentName) => {
            const agentData = currentGame.data[agentName];
            const totalMoves = agentData.board_history?.length || 0;
            const won = totalMoves < 100;
            
            return (
              <div key={agentName} className="relative">
                <Model 
                  agentName={agentName}
                  gameData={agentData}
                  currentMove={currentMove}
                />
                {won && currentMove >= totalMoves - 1 && (
                  <div className="absolute top-0 left-0 right-0 bg-green-500 text-white font-bold text-center py-2 rounded-t">
                    🎉 WON! 🎉
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );

  const renderDeepSeekTab = () => {
    if (!llmData || !llmData.DeepSeek) return <div>No DeepSeek data available</div>;
    
    const deepSeekMoves = llmData.DeepSeek;
    const currentTurn = deepSeekMoves[currentMove];
    const gameData = games[0].data.DeepSeek;
    
    if (!currentTurn || !gameData) return <div>No data for current move</div>;
    
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Board */}
          <div>
            <Model 
              agentName="DeepSeek"
              gameData={gameData}
              currentMove={currentMove}
            />
          </div>
          
          {/* Reasoning */}
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded">
              <h3 className="font-bold text-lg mb-2">Turn {currentTurn.turn}</h3>
              <div className="text-sm">
                <div><strong>Move:</strong> [{currentTurn.move[0]}, {currentTurn.move[1]}]</div>
                <div><strong>Mode:</strong> {currentTurn.reasoning?.mode}</div>
              </div>
            </div>

            {currentTurn.reasoning?.final_decision && (
              <div className="bg-green-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Final Decision</h4>
                <div className="text-sm">
                  <div className="mb-2">
                    <strong>Cell:</strong> [{currentTurn.reasoning.final_decision.cell[0]}, {currentTurn.reasoning.final_decision.cell[1]}]
                  </div>
                  <div>
                    <strong>Reason:</strong> {currentTurn.reasoning.final_decision.reason}
                  </div>
                </div>
              </div>
            )}

            {currentTurn.reasoning?.board_summary && (
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Board Summary</h4>
                <div className="text-sm space-y-1">
                  <div><strong>Hits:</strong> {currentTurn.reasoning.board_summary.hits?.length || 0}</div>
                  <div><strong>Misses:</strong> {currentTurn.reasoning.board_summary.misses?.length || 0}</div>
                  <div><strong>Sunk Ships:</strong> {currentTurn.reasoning.board_summary.sunk_ships?.length || 0}</div>
                </div>
              </div>
            )}

            {currentTurn.reasoning?.recommendation?.candidates && (
              <div className="bg-yellow-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Top 3 Candidates</h4>
                <div className="text-sm space-y-3">
                  {currentTurn.reasoning.recommendation.candidates.slice(0, 3).map((candidate, idx) => (
                    <div key={idx} className="border-b border-yellow-200 pb-2 last:border-b-0">
                      <div className="font-semibold">
                        {idx + 1}. [{candidate.cell[0]}, {candidate.cell[1]}]
                      </div>
                      <div className="text-gray-700">{candidate.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Battleship AI Games
        </h1>
        <div className="text-center mb-4 text-gray-600">
          {activeTab === 'all-games' && (
            <>
              <span className="text-lg font-semibold">Game: {currentGameIndex + 1} / {games.length}</span>
              <span className="mx-4">|</span>
            </>
          )}
          <span className="text-lg font-semibold">Move: {currentMove + 1} / {maxMoves}</span>
        </div>
        
        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 border-b-2 border-gray-300 justify-center">
            <button
              onClick={() => {
                setActiveTab('all-games');
                setCurrentMove(0);
              }}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'all-games'
                  ? 'bg-blue-500 text-white border-b-4 border-blue-700'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Models
            </button>
            <button
              onClick={() => {
                setActiveTab('deepseek-reasoning');
                setCurrentGameIndex(0);
                setCurrentMove(0);
                if (games.length > 0) {
                  const max = games[0].data.DeepSeek?.board_history?.length || 0;
                  setMaxMoves(max);
                }
              }}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'deepseek-reasoning'
                  ? 'bg-blue-500 text-white border-b-4 border-blue-700'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              DeepSeek Reasoning
            </button>
          </div>
        </div>
        
        {activeTab === 'all-games' ? renderAllGamesTab() : renderDeepSeekTab()}
      </div>
    </div>
  );
};

export default BattleshipViewer;
