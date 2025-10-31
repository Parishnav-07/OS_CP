"use client"
import React, { useState, useEffect } from 'react';

// Self-contained SVG icons for a clean, dependency-free UI
const PlusIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" />
        <path d="M12 5v14" />
    </svg>
);
const PlayIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
);
const StopIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" />
    </svg>
);
const RefreshCwIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 2v6h-6" />
        <path d="M21 13a9 9 0 1 1-3-7.7L21 8" />
    </svg>
);

// Main App component
const App1 = () => {
    // State hooks for managing the application's data and UI
    const [processes, setProcesses] = useState([]);
    const [newProcess, setNewProcess] = useState({
        id: '',
        arrivalTime: '',
        burstTime: '',
        priority: ''
    });
    const [algorithm, setAlgorithm] = useState('fcfs');
    const [quantumTime, setQuantumTime] = useState(2);
    const [ganttChart, setGanttChart] = useState([]);
    const [metrics, setMetrics] = useState({});
    const [simulationSteps, setSimulationSteps] = useState([]);
    const [simulationRunning, setSimulationRunning] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [completedProcesses, setCompletedProcesses] = useState([]);
    const [message, setMessage] = useState(null);
    const [processQueue, setProcessQueue] = useState([]);
    const [isIdle, setIsIdle] = useState(false);

    // Pre-defined color palette for processes
    const colors = [
        'bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-yellow-500',
        'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];

    // useEffect hook to handle the simulation loop
    useEffect(() => {
        let timeoutId;
        if (simulationRunning) {
            // Stop if everything is completed
            if (completedProcesses.length === processes.length && processes.length > 0) {
                setSimulationRunning(false);
                return;
            }

            timeoutId = setTimeout(() => {
                runSimulationStep();
            }, 500);
        }

        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simulationRunning, currentTime, completedProcesses, processQueue, processes, algorithm, quantumTime]);

    // Handles adding a new process from the user input form
    const handleAddProcess = (e) => {
        e.preventDefault();
        // Validate inputs
        if (!newProcess.id || newProcess.id.trim() === '' || newProcess.arrivalTime === '' || newProcess.burstTime === '') {
            setMessage('Please enter a unique Process ID and numeric values for Arrival Time and Burst Time.');
            return;
        }

        const arrival = Number(newProcess.arrivalTime);
        const burst = Number(newProcess.burstTime);
        const priorityVal = newProcess.priority === '' ? null : Number(newProcess.priority);

        if (Number.isNaN(arrival) || Number.isNaN(burst) || arrival < 0 || burst <= 0) {
            setMessage('Arrival Time must be >= 0 and Burst Time must be > 0.');
            return;
        }

        if ((algorithm === 'priority' || algorithm === 'hrrn') && (priorityVal === null || Number.isNaN(priorityVal))) {
            setMessage('Please provide a numeric priority for Priority/HRRN scheduling.');
            return;
        }

        const idUpper = newProcess.id.trim().toUpperCase();
        const processExists = processes.some(p => p.id === idUpper);
        if (processExists) {
            setMessage('Process ID must be unique.');
            return;
        }

        // Create a new process object and add it to the processes array
        const process = {
            id: idUpper,
            arrivalTime: arrival,
            burstTime: burst,
            remainingTime: burst,
            priority: priorityVal !== null ? priorityVal : 0,
            color: colors[processes.length % colors.length]
        };

        setProcesses(prev => [...prev, process]);
        // Reset the form
        setNewProcess({ id: '', arrivalTime: '', burstTime: '', priority: '' });
        setMessage(null);
    };

    // Handles spawning 5 processes automatically
    const handleSpawn5Processes = () => {
        const newProcesses = [];
        const existingIds = new Set(processes.map(p => p.id));
        
        // Sample process data
        const sampleProcesses = [
            { id: 'P1', arrivalTime: 0, burstTime: 6, priority: 3 },
            { id: 'P2', arrivalTime: 1, burstTime: 8, priority: 1 },
            { id: 'P3', arrivalTime: 2, burstTime: 7, priority: 4 },
            { id: 'P4', arrivalTime: 3, burstTime: 3, priority: 2 },
            { id: 'P5', arrivalTime: 4, burstTime: 4, priority: 5 }
        ];

        // Find next available process IDs if defaults exist
        let processCounter = 1;
        for (let i = 0; i < 5; i++) {
            let processId = sampleProcesses[i].id;
            
            // If process ID already exists, find next available ID
            while (existingIds.has(processId)) {
                processCounter++;
                processId = `P${processCounter}`;
            }
            
            const process = {
                id: processId,
                arrivalTime: sampleProcesses[i].arrivalTime,
                burstTime: sampleProcesses[i].burstTime,
                remainingTime: sampleProcesses[i].burstTime,
                priority: sampleProcesses[i].priority,
                color: colors[(processes.length + newProcesses.length) % colors.length]
            };
            
            newProcesses.push(process);
            existingIds.add(processId);
        }

        setProcesses(prev => [...prev, ...newProcesses]);
        setMessage(`Successfully added 5 processes: ${newProcesses.map(p => p.id).join(', ')}`);
    };

    // Resets all state to initial values (keeps algorithm selection)
    const resetSimulation = () => {
        setSimulationRunning(false);
        setCurrentTime(0);
        setGanttChart([]);
        setMetrics({});
        setSimulationSteps([]);
        setCompletedProcesses([]);
        setProcessQueue([]);
        setIsIdle(false);
        setMessage(null);
        setProcesses([]);
        setNewProcess({ id: '', arrivalTime: '', burstTime: '', priority: '' });
    };

    // Main function to run the simulation based on the selected algorithm
    const runSimulationStep = () => {
        // Work on copies and then update states at the end
        let newGanttChart = [...ganttChart];
        let newCompletedProcesses = [...completedProcesses];
        let newSimulationSteps = [...simulationSteps];
        let newProcessQueue = [...processQueue];
        let updatedProcesses = processes.map(p => ({ ...p }));
        let currentRunningProcess = null;

        // Add newly arrived processes to the queue
        const newlyArrived = updatedProcesses.filter(p => p.arrivalTime === currentTime && !newProcessQueue.some(q => q.id === p.id) && !newCompletedProcesses.some(cp => cp.id === p.id));
        if (newlyArrived.length > 0) {
            newlyArrived.sort((a, b) => a.id.localeCompare(b.id));
            newProcessQueue = [...newProcessQueue, ...newlyArrived];
        }

        // Select process based on algorithm
        if (algorithm === 'rr') {
            if (newProcessQueue.length > 0) {
                currentRunningProcess = newProcessQueue[0];
            }
        } else {
            const readyProcesses = updatedProcesses.filter(p => p.arrivalTime <= currentTime && !newCompletedProcesses.some(cp => cp.id === p.id) && p.remainingTime > 0);
            if (readyProcesses.length > 0) {
                if (algorithm === 'fcfs') {
                    // First Come First Serve - select process with earliest arrival time, then by ID for tie-breaking
                    currentRunningProcess = readyProcesses.reduce((prev, curr) => {
                        if (prev.arrivalTime < curr.arrivalTime) return prev;
                        if (prev.arrivalTime > curr.arrivalTime) return curr;
                        return prev.id.localeCompare(curr.id) <= 0 ? prev : curr;
                    });
                } else if (algorithm === 'sjf') {
                    currentRunningProcess = readyProcesses.reduce((prev, curr) => prev.remainingTime <= curr.remainingTime ? prev : curr);
                } else if (algorithm === 'ljf') {
                    // Longest Job First - select process with longest burst time
                    currentRunningProcess = readyProcesses.reduce((prev, curr) => prev.burstTime >= curr.burstTime ? prev : curr);
                } else if (algorithm === 'priority') {
                    currentRunningProcess = readyProcesses.reduce((prev, curr) => prev.priority <= curr.priority ? prev : curr);
                } else if (algorithm === 'lrjf') {
                    currentRunningProcess = readyProcesses.reduce((prev, curr) => prev.remainingTime >= curr.remainingTime ? prev : curr);
                } else if (algorithm === 'hrrn') {
                    // Highest Response Ratio Next - calculate response ratio for each process
                    const processesWithRatio = readyProcesses.map(p => {
                        const waitingTime = currentTime - p.arrivalTime;
                        const responseRatio = (waitingTime + p.burstTime) / p.burstTime;
                        return { ...p, responseRatio };
                    });
                    currentRunningProcess = processesWithRatio.reduce((prev, curr) => 
                        prev.responseRatio >= curr.responseRatio ? prev : curr
                    );
                }
            }
        }

        if (currentRunningProcess) {
            const lastGanttEntry = newGanttChart.length > 0 ? newGanttChart[newGanttChart.length - 1] : null;
            const needsPreemption = lastGanttEntry && lastGanttEntry.id !== currentRunningProcess.id;

            if (needsPreemption || lastGanttEntry === null) {
                newGanttChart.push({ id: currentRunningProcess.id, start: currentTime, end: currentTime + 1, color: currentRunningProcess.color, quantumUsed: 1 });
            } else {
                newGanttChart[newGanttChart.length - 1].end++;
                if (algorithm === 'rr') {
                    newGanttChart[newGanttChart.length - 1].quantumUsed++;
                }
            }

            // Decrement remaining time
            const processIndex = updatedProcesses.findIndex(p => p.id === currentRunningProcess.id);
            if (processIndex !== -1) {
                updatedProcesses[processIndex].remainingTime--;
            }

            newSimulationSteps.push(`Time ${currentTime}: Process ${currentRunningProcess.id} is running. Remaining time: ${updatedProcesses[processIndex].remainingTime}`);

            // Handle completion
            if (updatedProcesses[processIndex].remainingTime === 0) {
                const completionTime = currentTime + 1;
                const turnaroundTime = completionTime - currentRunningProcess.arrivalTime;
                const firstRun = newGanttChart.find(g => g.id === currentRunningProcess.id)?.start ?? currentRunningProcess.arrivalTime;
                const responseTime = firstRun - currentRunningProcess.arrivalTime;
                const waitingTime = turnaroundTime - currentRunningProcess.burstTime;

                newCompletedProcesses.push({
                    ...currentRunningProcess,
                    completionTime,
                    turnaroundTime,
                    waitingTime,
                    responseTime
                });

                newSimulationSteps.push(`Time ${completionTime}: Process ${currentRunningProcess.id} completes.`);

                if (algorithm === 'rr') {
                    // Remove from queue (safely)
                    if (newProcessQueue.length > 0 && newProcessQueue[0].id === currentRunningProcess.id) {
                        newProcessQueue.shift();
                    } else {
                        newProcessQueue = newProcessQueue.filter(p => p.id !== currentRunningProcess.id);
                    }
                }
            } else if (algorithm === 'rr' && newGanttChart[newGanttChart.length - 1].quantumUsed === quantumTime) {
                // Quantum expired
                newSimulationSteps.push(`Time ${currentTime + 1}: Quantum for ${currentRunningProcess.id} expires. Process moved to end of queue.`);
                const processToMove = newProcessQueue.shift();
                if (processToMove) newProcessQueue.push(processToMove);
            }

            // Update main process list with remaining times
            setProcesses(updatedProcesses);
            setProcessQueue(newProcessQueue);
            setGanttChart(newGanttChart);
            setCompletedProcesses(newCompletedProcesses);
            setSimulationSteps(newSimulationSteps);
            setIsIdle(false);
        } else {
            // CPU idle
            newSimulationSteps.push(`Time ${currentTime}: CPU is idle.`);
            setSimulationSteps(newSimulationSteps);
            setIsIdle(true);
        }

        // Increment time
        setCurrentTime(prev => prev + 1);

        // If finished, compute metrics
        if (newCompletedProcesses.length === processes.length && processes.length > 0) {
            calculateFinalMetrics(newCompletedProcesses);
            setSimulationRunning(false);
        }
    };

    // Calculates and sets the final metrics for all processes
    const calculateFinalMetrics = (completed) => {
        const calculatedMetrics = {};
        completed.forEach(p => {
            calculatedMetrics[p.id] = {
                completionTime: p.completionTime,
                turnaroundTime: p.turnaroundTime,
                waitingTime: p.waitingTime,
                responseTime: p.responseTime
            };
        });
        setMetrics(calculatedMetrics);
    };

    // Calculates average values for metrics
    const calculateAverages = () => {
        if (completedProcesses.length === 0) return { avgTAT: '-', avgWT: '-', avgRT: '-' };

        const totalTAT = completedProcesses.reduce((acc, p) => acc + p.turnaroundTime, 0);
        const totalWT = completedProcesses.reduce((acc, p) => acc + p.waitingTime, 0);
        const totalRT = completedProcesses.reduce((acc, p) => acc + p.responseTime, 0);

        return {
            avgTAT: (totalTAT / completedProcesses.length).toFixed(2),
            avgWT: (totalWT / completedProcesses.length).toFixed(2),
            avgRT: (totalRT / completedProcesses.length).toFixed(2)
        };
    };

    const averages = calculateAverages();

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans antialiased">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-12">
                    <h1 className="text-5xl font-extrabold text-blue-400 mb-2">Scheduling Simulator</h1>
                    <p className="text-lg text-gray-400">Visualize Preemptive CPU Scheduling Algorithms</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* User Input and Controls Section */}
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg md:col-span-1">
                        <h2 className="text-2xl font-bold mb-4 text-white">Add Processes</h2>
                        {message && (
                            <div className="bg-yellow-800 text-yellow-200 px-4 py-3 rounded-lg mb-4 text-sm font-semibold">
                                {message}
                            </div>
                        )}
                        <form onSubmit={handleAddProcess} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Process ID (e.g., P1)"
                                value={newProcess.id}
                                onChange={(e) => setNewProcess({ ...newProcess, id: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                                type="number"
                                placeholder="Arrival Time"
                                value={newProcess.arrivalTime}
                                onChange={(e) => setNewProcess({ ...newProcess, arrivalTime: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                                type="number"
                                placeholder="Burst Time"
                                value={newProcess.burstTime}
                                onChange={(e) => setNewProcess({ ...newProcess, burstTime: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {(algorithm === 'priority' || algorithm === 'hrrn') && (
                                <input
                                    type="number"
                                    placeholder="Priority (Lower is higher priority)"
                                    value={newProcess.priority}
                                    onChange={(e) => setNewProcess({ ...newProcess, priority: e.target.value })}
                                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            )}
                            <button type="submit" className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                                <PlusIcon className="w-5 h-5 mr-2" /> Add Process
                            </button>
                        </form>
                        
                        {/* Button to spawn 5 processes automatically */}
                        <button 
                            type="button" 
                            onClick={handleSpawn5Processes}
                            className="w-full mt-4 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                        >
                            <RefreshCwIcon className="w-5 h-5 mr-2" /> Add 5 Sample Processes
                        </button>

                        <div className="mt-8">
                            <h3 className="text-xl font-bold mb-3 text-white">Select Algorithm</h3>
                            <div className="space-y-2">
                                <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="fcfs" checked={algorithm === 'fcfs'} onChange={() => { setAlgorithm('fcfs'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>First Come First Serve (FCFS)</span>
                                </label>
                                <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="sjf" checked={algorithm === 'sjf'} onChange={() => { setAlgorithm('sjf'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Shortest Remaining Job First (SRTF)</span>
                                </label>
                                <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="ljf" checked={algorithm === 'ljf'} onChange={() => { setAlgorithm('ljf'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Longest Job First (LJF)</span>
                                </label>
                                <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="priority" checked={algorithm === 'priority'} onChange={() => { setAlgorithm('priority'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Preemptive Priority</span>
                                </label>
                                {/* <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="hrrn" checked={algorithm === 'hrrn'} onChange={() => { setAlgorithm('hrrn'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Highest Response Ratio Next (HRRN)</span>
                                </label> */}
                                <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="rr" checked={algorithm === 'rr'} onChange={() => { setAlgorithm('rr'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Round Robin</span>
                                </label>
                                {/* <label className="flex items-center space-x-3 text-gray-300">
                                    <input type="radio" name="algorithm" value="lrjf" checked={algorithm === 'lrjf'} onChange={() => { setAlgorithm('lrjf'); resetSimulation(); }} className="form-radio text-blue-500" />
                                    <span>Longest Remaining Job First (LRJF)</span>
                                </label> */}
                            </div>
                            {algorithm === 'rr' && (
                                <div className="mt-4">
                                    <label htmlFor="quantum" className="block text-sm font-medium text-gray-300">Quantum Time</label>
                                    <input
                                        type="number"
                                        id="quantum"
                                        value={quantumTime}
                                        onChange={(e) => setQuantumTime(Math.max(1, Number(e.target.value) || 1))}
                                        min="1"
                                        className="mt-1 w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-between space-x-2">
                            <button onClick={() => setSimulationRunning(true)} disabled={processes.length === 0 || simulationRunning} className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                                <PlayIcon className="w-5 h-5 mr-2" /> Run
                            </button>
                            <button onClick={() => setSimulationRunning(false)} disabled={!simulationRunning} className="flex-1 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                                <StopIcon className="w-5 h-5 mr-2" /> Pause
                            </button>
                            <button onClick={resetSimulation} className="flex-1 flex items-center justify-center bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                                <RefreshCwIcon className="w-5 h-5 mr-2" /> Reset
                            </button>
                        </div>
                    </div>

                    {/* Simulation Visualization and Output Section */}
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg md:col-span-2">
                        <h2 className="text-2xl font-bold mb-4 text-white">Visualization</h2>
                        <div className="space-y-6">
                            {/* Gantt Chart Display */}
                            <div>
                                <h3 className="text-xl font-semibold mb-2 text-white">Gantt Chart</h3>
                                <div className="relative">
                                    <div className="flex items-end border-b-2 border-l-2 border-gray-500 overflow-x-auto relative pb-8">
                                        {isIdle && (
                                            <div
                                                className="relative h-12 bg-gray-700 text-white text-center flex items-center justify-center rounded-sm mr-1"
                                                style={{ width: '30px', minWidth: '30px' }}
                                            >
                                                <span className="font-bold text-xs">Idle</span>
                                            </div>
                                        )}
                                        {ganttChart.map((item, index) => (
                                            <div
                                                key={index}
                                                className={`relative h-12 ${item.color} text-white text-center flex items-center justify-center rounded-sm transition-all duration-300 ease-in-out transform hover:scale-105 mr-1`}
                                                style={{ width: `${(item.end - item.start) * 30}px`, minWidth: '30px' }}
                                            >
                                                <span className="font-bold text-xs">{item.id}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Time labels */}
                                    <div className="flex relative">
                                        {/* Starting time label */}
                                        <div className="absolute left-0 -bottom-2 text-xs text-gray-400 font-medium">
                                            0
                                        </div>
                                        {/* Time labels for each process end */}
                                        {ganttChart.map((item, index) => (
                                            <div
                                                key={`time-${index}`}
                                                className="text-xs text-gray-400 font-medium absolute -bottom-2"
                                                style={{ left: `${item.end * 30}px` }}
                                            >
                                                {item.end}
                                            </div>
                                        ))}
                                        {/* Current time if simulation is running and processes exist */}
                                        {simulationRunning && ganttChart.length > 0 && (
                                            <div
                                                className="text-xs text-blue-400 font-bold absolute -bottom-2"
                                                style={{ left: `${currentTime * 30}px` }}
                                            >
                                                {currentTime}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Step-by-step description */}
                            <div>
                                <h3 className="text-xl font-semibold mb-2 text-white">Simulation Steps</h3>
                                <div className="bg-gray-700 p-4 rounded-lg h-48 overflow-y-auto custom-scrollbar text-sm">
                                    {simulationSteps.map((step, index) => (
                                        <div key={index} className="mb-1 text-gray-300">{step}</div>
                                    ))}
                                    {simulationSteps.length === 0 && (
                                        <p className="text-gray-500">Press 'Run' to start the simulation.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Metrics Table Section */}
                <div className="mt-8 bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold mb-4 text-white">Metrics</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full table-auto text-left whitespace-nowrap">
                            <thead>
                                <tr className="bg-gray-700 text-gray-300">
                                    <th className="px-4 py-2 rounded-tl-lg">Process</th>
                                    <th className="px-4 py-2">Arrival Time (AT)</th>
                                    <th className="px-4 py-2">Burst Time (BT)</th>
                                    {(algorithm === 'priority' || algorithm === 'hrrn') && <th className="px-4 py-2">Priority</th>}
                                    <th className="px-4 py-2">Completion Time (CT)</th>
                                    <th className="px-4 py-2">Turnaround Time (TAT)</th>
                                    <th className="px-4 py-2">Waiting Time (WT)</th>
                                    <th className="px-4 py-2 rounded-tr-lg">Response Time (RT)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processes.map(process => (
                                    <tr key={process.id} className="border-b border-gray-700 hover:bg-gray-700 transition-colors">
                                        <td className="px-4 py-2 font-semibold flex items-center">
                                            <div className={`w-3 h-3 rounded-full ${process.color} mr-2`} />
                                            {process.id}
                                        </td>
                                        <td className="px-4 py-2">{process.arrivalTime}</td>
                                        <td className="px-4 py-2">{process.burstTime}</td>
                                        {(algorithm === 'priority' || algorithm === 'hrrn') && <td className="px-4 py-2">{process.priority}</td>}
                                        <td className="px-4 py-2">{completedProcesses.find(p => p.id === process.id)?.completionTime || '-'}</td>
                                        <td className="px-4 py-2">{completedProcesses.find(p => p.id === process.id)?.turnaroundTime || '-'}</td>
                                        <td className="px-4 py-2">{completedProcesses.find(p => p.id === process.id)?.waitingTime || '-'}</td>
                                        <td className="px-4 py-2">{completedProcesses.find(p => p.id === process.id)?.responseTime || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-700 text-gray-200">
                                <tr>
                                    <td className="px-4 py-2 rounded-bl-lg font-bold" colSpan={(algorithm === 'priority' || algorithm === 'hrrn') ? 4 : 3}>Averages</td>
                                    {/* CT (no average) */}
                                    <td className="px-4 py-2">-</td>
                                    <td className="px-4 py-2">{averages.avgTAT}</td>
                                    <td className="px-4 py-2">{averages.avgWT}</td>
                                    <td className="px-4 py-2 rounded-br-lg">{averages.avgRT}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default App1;
