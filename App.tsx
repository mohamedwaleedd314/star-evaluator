import React, { useState, useRef, useEffect, useCallback } from 'react';
import FormEditor from './components/FormEditor';
import FormPreview from './components/FormPreview';
import SessionHistory from './components/SessionHistory';
import WelcomePage from './components/WelcomePage';
import { FormConfig, INITIAL_CONFIG, EvaluationData, INITIAL_DATA } from './types';
import { PrinterIcon, StarLogo, DownloadIcon, ResetIcon, SheetIcon, CheckIcon, ExcelIcon, UserPlusIcon, HistoryIcon } from './components/Icons';
import { ToastContainer, useToast } from './components/Toast';

declare global {
  interface Window {
    html2canvas: any;
    jspdf: any;
    XLSX: any;
  }
}

const STORAGE_KEYS = {
  CONFIG: 'star_evaluator_config',
  DATA: 'star_evaluator_data',
  HISTORY: 'star_evaluator_history',
};

function App() {
  const [hasStarted, setHasStarted] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.CONFIG) !== null;
  });
  const [config, setConfig] = useState<FormConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
    return saved ? JSON.parse(saved) : INITIAL_CONFIG;
  });
  const [data, setData] = useState<EvaluationData>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DATA);
    return saved ? JSON.parse(saved) : {
      ...INITIAL_DATA,
      technicalAnswers: INITIAL_DATA.technicalAnswers || {}
    };
  });
  const [history, setHistory] = useState<EvaluationData[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : [];
  });
  const [showHistory, setShowHistory] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [searchQuery, setSearchQuery] = useState('');
  const previewRef = useRef<HTMLDivElement>(null);
  const { toasts, showToast, removeToast } = useToast();

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + S: Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (config.submissionUrl) {
          handleSaveToSheets();
        } else {
          showToast('Please configure Google Sheets URL first', 'warning');
        }
      }
      // Ctrl/Cmd + E: Export Excel
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleExportExcel();
      }
      // Ctrl/Cmd + P: Print
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        handlePrint();
      }
      // Ctrl/Cmd + N: New Candidate
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNewCandidate();
      }
      // Escape: Close modals
      if (e.key === 'Escape') {
        // Could add modal closing logic here
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.submissionUrl]);

  // Validation helper
  const validateData = useCallback((): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    if (!data.memberName.trim()) errors.push('Member name is required');
    if (!data.appliedRole.trim()) errors.push('Applied role is required');
    if (!config.committeeName.trim()) errors.push('Committee name is required');
    if (!config.headName.trim()) errors.push('Head name is required');
    
    // Validate scores are within range
    Object.entries(data.scores).forEach(([key, value]) => {
      const num = parseInt(value as string);
      if (value && (isNaN(num) || num < 0 || num > 10)) {
        errors.push(`${key} score must be between 0 and 10`);
      }
    });

    return { valid: errors.length === 0, errors };
  }, [data, config]);
  
  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset the form configuration and data? All changes will be lost.")) {
      setConfig(INITIAL_CONFIG);
      setData({
        ...INITIAL_DATA,
        technicalAnswers: {}
      });
      setHistory([]);
      setSaveStatus('idle');
      localStorage.removeItem(STORAGE_KEYS.CONFIG);
      localStorage.removeItem(STORAGE_KEYS.DATA);
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      showToast('Form reset successfully', 'success');
    }
  };

  // Filter history based on search query
  const filteredHistory = history.filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      item.memberName?.toLowerCase().includes(query) ||
      item.appliedRole?.toLowerCase().includes(query) ||
      item.decision?.toLowerCase().includes(query)
    );
  });

  // Calculate statistics
  const statistics = {
    total: history.length,
    accepted: history.filter(h => h.decision === 'Accept').length,
    rejected: history.filter(h => h.decision === 'Reject').length,
    waitingList: history.filter(h => h.decision === 'Waiting List').length,
    averageScore: history.length > 0 
      ? Math.round(history.reduce((sum, h) => sum + calculateTotalScore(h), 0) / history.length)
      : 0,
  };

  // Import/Export Configuration
  const handleImportConfig = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string);
          setConfig(imported);
          showToast('Configuration imported successfully', 'success');
        } catch (error) {
          showToast('Failed to import configuration. Invalid file format.', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleExportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.committeeName.replace(/\s+/g, '_')}_config.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Configuration exported successfully', 'success');
  };

  const handleNewCandidate = () => {
    if (data.memberName && !window.confirm("Start new candidate? Ensure you have saved the current one.")) {
      return;
    }
    setData({
      ...INITIAL_DATA,
      technicalAnswers: {}
    });
    setSaveStatus('idle');
    showToast('New candidate form ready', 'success');
  };

  const calculateTotalScore = (d: EvaluationData) => {
      let total = 0;
      Object.values(d.scores).forEach(val => {
        const n = parseInt(val as string);
        if (!isNaN(n)) total += n;
      });
      Object.values(d.technicalScores).forEach(val => {
        total += (val as number);
      });
      return total;
  };

  const handleSaveToSheets = async () => {
    if (!config.submissionUrl) {
      showToast('Please configure a Google Sheets Web App URL in the settings first', 'warning');
      return;
    }

    const validation = validateData();
    if (!validation.valid) {
      showToast(`Validation failed: ${validation.errors[0]}`, 'error');
      return;
    }

    setIsSaving(true);
    setSaveStatus('idle');

    try {
      const totalScore = calculateTotalScore(data);

      const payload = {
        ...data,
        totalScore,
        committeeName: config.committeeName,
        committeeRole: config.roleName,
        headName: config.headName,
        interviewDate: config.interviewDate,
        timestamp: new Date().toISOString()
      };

      // Include technical answers in the payload if available
      if (data.technicalAnswers) {
        payload.technicalAnswers = data.technicalAnswers;
      }

      await fetch(config.submissionUrl, {
        method: 'POST',
        body: JSON.stringify(payload),
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setSaveStatus('success');
      
      // Add to local history on successful save
      const dataWithTimestamp = { ...data, savedAt: new Date().toISOString() };
      setHistory(prev => [...prev, dataWithTimestamp]);

      showToast(`Successfully saved ${data.memberName || 'candidate'} to Google Sheets`, 'success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error("Failed to save", error);
      setSaveStatus('error');
      showToast('Failed to save to Google Sheets. Check console for details.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = (dataToExport: EvaluationData = data, filenamePrefix?: string) => {
    try {
      if (!window.XLSX) {
        showToast('Excel library not loaded. Please refresh the page.', 'error');
        return;
      }

      const totalScore = calculateTotalScore(dataToExport);

      // Prepare flat data object for Excel
      const exportData: Record<string, any> = {
        "Member Name": dataToExport.memberName,
        "Applied Role": dataToExport.appliedRole,
        "Committee": config.committeeName,
        "Head Name": config.headName,
        "Interview Date": config.interviewDate,
        "Total Score": totalScore,
        "Decision": dataToExport.decision,
        "First Impression (10)": dataToExport.scores.firstImpression,
        "Commitment (10)": dataToExport.scores.commitment,
        "Time Management (10)": dataToExport.scores.timeManagement,
        "Communication (10)": dataToExport.scores.communication,
        "Adaptability (10)": dataToExport.scores.adaptability,
      };

      // Dynamically add technical questions with score and answer
      config.technicalQuestions.forEach((q, idx) => {
          exportData[`Tech Q${idx + 1}: ${q.text.substring(0, 20)}... (${q.maxPoints}) Score`] = dataToExport.technicalScores[q.id] || 0;
          exportData[`Tech Q${idx + 1}: ${q.text.substring(0, 20)}... Answer`] = dataToExport.technicalAnswers?.[q.id] || '';
      });

      // Add remaining text fields
      exportData["Strengths"] = dataToExport.swot.strengths;
      exportData["Weaknesses"] = dataToExport.swot.weaknesses;
      exportData["Opportunities"] = dataToExport.swot.opportunities;
      exportData["Threats"] = dataToExport.swot.threats;
      exportData["Team Fit Notes"] = dataToExport.teamFitNotes;
      exportData["Feedback Notes"] = dataToExport.feedbackNotes;

      const wb = window.XLSX.utils.book_new();
      const ws = window.XLSX.utils.json_to_sheet([exportData]);
      const wscols = Object.keys(exportData).map(key => ({ wch: Math.max(key.length + 5, 15) }));
      ws['!cols'] = wscols;

      window.XLSX.utils.book_append_sheet(wb, ws, "Evaluation");
      const fname = filenamePrefix || dataToExport.memberName || "evaluation";
      window.XLSX.writeFile(wb, `${fname.replace(/\s+/g, '_')}.xlsx`);
      showToast('Excel file exported successfully', 'success');
    } catch (error) {
      console.error('Export failed', error);
      showToast('Failed to export Excel file', 'error');
    }
  };

  const handleExportSessionExcel = () => {
    if (history.length === 0) return;

    const exportRows = history.map(h => {
        const totalScore = calculateTotalScore(h);
        const row: Record<string, any> = {
            "Member Name": h.memberName,
            "Applied Role": h.appliedRole,
            "Committee": config.committeeName,
            "Head Name": config.headName,
            "Interview Date": config.interviewDate,
            "Total Score": totalScore,
            "Decision": h.decision,
            "First Impression": h.scores.firstImpression,
            "Commitment": h.scores.commitment,
            "Time Mgmt": h.scores.timeManagement,
            "Communication": h.scores.communication,
            "Adaptability": h.scores.adaptability,
        };
        config.technicalQuestions.forEach((q, idx) => {
            row[`Tech Q${idx + 1} Score`] = h.technicalScores[q.id] || 0;
            row[`Tech Q${idx + 1} Answer`] = h.technicalAnswers ? (h.technicalAnswers[q.id] || '') : '';
        });
        row["Strengths"] = h.swot.strengths;
        row["Weaknesses"] = h.swot.weaknesses;
        row["Notes"] = h.teamFitNotes + " | " + h.feedbackNotes;
        return row;
    });

    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet(exportRows);
    window.XLSX.utils.book_append_sheet(wb, ws, "Session History");
    window.XLSX.writeFile(wb, `${config.committeeName.replace(/\s+/g, '_')}_Session_Report.xlsx`);
  };

  const handleExportPDF = async () => {
    if (!previewRef.current || isExporting) return;
    
    if (!window.html2canvas || !window.jspdf) {
      showToast('PDF libraries not loaded. Please refresh the page.', 'error');
      return;
    }
    
    setIsExporting(true);
    showToast('Generating PDF...', 'info');
    
    setTimeout(async () => {
      try {
        const element = previewRef.current;
        if (!element) return;

        const canvas = await window.html2canvas(element, {
          scale: 2, 
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        });

        const imgData = canvas.toDataURL('image/png');
        
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const imgWidth = 210; 
        const pageHeight = 297; 
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const fileName = data.memberName 
          ? `${data.memberName.replace(/\s+/g, '_')}_Evaluation.pdf` 
          : `${config.committeeName.replace(/\s+/g, '_')}_form.pdf`;

        pdf.save(fileName);
        showToast('PDF exported successfully', 'success');
      } catch (error) {
        console.error("Export failed", error);
        showToast('Failed to export PDF', 'error');
      } finally {
        setIsExporting(false);
      }
    }, 100); 
  };

  if (!hasStarted) {
    return <WelcomePage onStart={() => setHasStarted(true)} />;
  }

  return (
    <div className="flex h-screen w-full bg-brand-black">
      
      {/* Left Sidebar: Editor (Hidden on Print) */}
      <div className="w-[350px] xl:w-[400px] h-full no-print flex-shrink-0 shadow-2xl z-10">
        <FormEditor 
          config={config} 
          setConfig={setConfig}
          onImportConfig={handleImportConfig}
          onExportConfig={handleExportConfig}
        />
      </div>

      {/* Main Content: Preview Area */}
      <div className="flex-1 h-full overflow-y-auto bg-gray-900/50 flex flex-col relative print:bg-white print:p-0 print:overflow-visible print:h-auto print:w-full print:block">
        
        {/* Toolbar (Hidden on Print) */}
        <div className="no-print sticky top-0 z-20 bg-brand-black/80 backdrop-blur-md border-b border-brand-purple/20 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <StarLogo className="w-6 h-6" />
            <span className="font-bold text-gray-200 hidden sm:inline">Form Builder</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
            
            <button 
              onClick={handleNewCandidate}
              className="flex items-center gap-2 bg-brand-purple hover:bg-brand-purpleDark text-white px-3 py-2 rounded-lg font-medium transition-all shadow-lg shadow-brand-purple/20 mr-2 whitespace-nowrap"
              title="Clear form for next candidate"
            >
              <UserPlusIcon />
              <span className="hidden lg:inline">New Candidate</span>
            </button>

            {/* Save Actions Group */}
            <div className="flex bg-gray-800 rounded-lg border border-gray-700 mr-2 whitespace-nowrap">
              <button 
                onClick={handleSaveToSheets}
                disabled={isSaving || !config.submissionUrl}
                className={`flex items-center gap-2 px-3 py-2 rounded-l-lg font-medium transition-all border-r border-gray-700 ${
                  saveStatus === 'success' 
                    ? 'bg-green-900/30 text-green-400' 
                    : 'hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
                title={!config.submissionUrl ? "Add Sheet URL in settings first" : "Save to Google Sheets & Log to History"}
              >
                {isSaving ? <span className="animate-pulse text-xs">Saving...</span> : saveStatus === 'success' ? <CheckIcon /> : <SheetIcon />}
                <span className="hidden md:inline">Sheets</span>
              </button>

              <button 
                onClick={() => handleExportExcel(data)}
                className="flex items-center gap-2 px-3 py-2 rounded-r-lg font-medium transition-all hover:bg-gray-700 text-white"
                title="Export Current as Excel"
              >
                <ExcelIcon />
                <span className="hidden md:inline">Excel</span>
              </button>
            </div>

            <button 
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all border border-gray-700 disabled:opacity-50 whitespace-nowrap"
            >
              {isExporting ? <span className="animate-pulse">Processing...</span> : <><DownloadIcon /><span className="hidden xl:inline">PDF</span></>}
            </button>

            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all border border-gray-700 whitespace-nowrap"
            >
              <PrinterIcon />
              <span className="hidden xl:inline">Print</span>
            </button>

             <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all border border-gray-700 ml-2 ${showHistory ? 'bg-brand-purple text-white' : 'bg-gray-800 text-gray-400'}`}
              title="Toggle History Panel"
            >
              <HistoryIcon />
            </button>
          </div>
        </div>

        {/* Preview Container */}
        <div className="flex-1 p-8 print:p-0 print:w-full flex justify-center">
           <div ref={previewRef} className="w-full max-w-[210mm]">
              <FormPreview 
                config={config} 
                data={data} 
                setData={setData}
                exportMode={isExporting} 
              />
           </div>
        </div>

      </div>

      {/* Right Sidebar: Session History (Collapsible) */}
      {showHistory && (
        <div className="no-print flex-shrink-0 shadow-2xl z-10 hidden md:block">
           <SessionHistory 
             history={filteredHistory} 
             onExportSession={handleExportSessionExcel}
             searchQuery={searchQuery}
             onSearchChange={setSearchQuery}
             statistics={statistics}
           />
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;