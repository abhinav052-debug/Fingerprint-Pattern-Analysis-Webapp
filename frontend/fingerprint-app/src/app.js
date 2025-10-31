import React, { useState, useEffect } from 'react';
import { ChevronUp, Fingerprint, Search, Microscope, BookOpen, ArrowDown, Zap, Eye, Upload, FileImage, CheckCircle, XCircle, Plus } from 'lucide-react';

const API_BASE_URL = "http://127.0.0.1:8000";

// A functional, reusable component for a single file upload area
const FileUploadCard = ({ title, description, onFileSelect, loading, result }) => {
  const [dragOver, setDragOver] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const handleFileSelection = (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelection(e.dataTransfer.files);
  };

  const handleFileInput = (e) => {
    handleFileSelection(e.target.files);
  };
  
  useEffect(() => {
    return () => {
        if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 shadow-lg hover:shadow-xl">
      <div className="text-center mb-6">
        <div className="inline-block p-4 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full mb-4">
          <FileImage className="h-12 w-12 text-blue-600" />
        </div>
        <h3 className="text-2xl font-bold text-blue-600 mb-2">{title}</h3>
        <p className="text-slate-600">{description}</p>
      </div>

      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-blue-300 hover:border-blue-400'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
      >
        <Upload className="h-16 w-16 text-blue-400 mx-auto mb-4" />
        <div className="mb-4">
          <label className="cursor-pointer">
            <span className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-8 py-3 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 inline-block">
              {loading ? 'Processing...' : 'Upload Fingerprint'}
            </span>
            <input
              type="file"
              className="hidden"
              accept="image/png, image/jpeg"
              onChange={handleFileInput}
              disabled={loading}
            />
          </label>
        </div>
        <p className="text-slate-500">Select a file or drag and drop here</p>
      </div>
      
      {imagePreview && (
          <div className="mt-6 p-2 bg-slate-100 rounded-lg">
            <img src={imagePreview} alt="Preview" className="max-h-48 w-full object-contain rounded-md" />
          </div>
      )}

      {result && (
        <div className="mt-6 p-4 bg-white rounded-xl border border-blue-200">
          {result.error ? (
            <div className="flex items-center text-red-600">
              <XCircle className="h-5 w-5 mr-2" />
              <span className="font-semibold">{result.error}</span>
            </div>
          ) : (
            <div>
              <div className="flex items-center text-green-600 mb-3">
                <CheckCircle className="h-5 w-5 mr-2" />
                <span className="font-semibold">Analysis Complete</span>
              </div>
              <div className="text-sm text-slate-700 space-y-2">
                {Object.entries(result).map(([key, value]) => {
                  if (key === 'ai_analysis') {
                    return (
                       <div key={key} className="mt-4 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                          <h4 className="font-bold text-blue-800 mb-2">AI Analysis:</h4>
                          <p className="whitespace-pre-wrap font-sans text-slate-600 text-xs leading-relaxed">{value}</p>
                       </div>
                    )
                  }
                  if (key === 'path' || key === 'id') return null;
                  return (
                    <div key={key} className="flex justify-between items-center border-b border-slate-200 py-1">
                      <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span>
                      <span className="text-blue-600 font-semibold text-right">
                        {key.includes('percentage') ? `${parseFloat(value).toFixed(2)}%` : value.toString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// A dedicated component for uploading two files for comparison
const TwoFileUploadCard = ({ title, description, onFileSelect, loading, result }) => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [preview1, setPreview1] = useState(null);
  const [preview2, setPreview2] = useState(null);

  const handleFileChange = (file, setter, previewSetter) => {
      if(file) {
          setter(file);
          const previewUrl = URL.createObjectURL(file);
          previewSetter(previewUrl);
      }
  };

  const SingleUploader = ({ onFileChange, previewSrc, file, title }) => {
      const [dragOver, setDragOver] = useState(false);
      const handleDrop = (e) => { e.preventDefault(); setDragOver(false); onFileChange(e.dataTransfer.files[0]); };
      const handleFileInput = (e) => onFileChange(e.target.files[0]);

      useEffect(() => {
        return () => {
            if (previewSrc) URL.revokeObjectURL(previewSrc);
        };
      }, [previewSrc]);

      return (
          <div className="w-full">
              <h4 className="font-semibold text-lg text-slate-700 mb-2 text-center">{title}</h4>
              <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-blue-300'}`}
                  onDrop={handleDrop} onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}>
                  <Upload className="h-10 w-10 text-blue-400 mx-auto mb-3" />
                  <label className="cursor-pointer">
                      <span className="text-blue-600 hover:text-blue-800 font-semibold">Choose file</span>
                      <span className="text-slate-500"> or drag here</span>
                      <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileInput} disabled={loading} />
                  </label>
              </div>
              {previewSrc && (
                <div className="mt-4 p-2 bg-slate-100 rounded-lg">
                  <img src={previewSrc} alt="Preview" className="max-h-32 w-full object-contain rounded-md" />
                  <p className="text-xs text-center mt-1 truncate text-slate-600">{file?.name}</p>
                </div>
              )}
          </div>
      );
  };
  
  const handleCompareClick = () => {
      if (file1 && file2) {
          onFileSelect(file1, file2);
      }
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 shadow-lg hover:shadow-xl">
        <div className="text-center mb-6">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full mb-4">
              <Microscope className="h-12 w-12 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-blue-600 mb-2">{title}</h3>
            <p className="text-slate-600">{description}</p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-6">
            <SingleUploader onFileChange={(file) => handleFileChange(file, setFile1, setPreview1)} previewSrc={preview1} file={file1} title="Fingerprint 1"/>
            <div className="text-blue-400 self-center">
                <Plus size={32} />
            </div>
            <SingleUploader onFileChange={(file) => handleFileChange(file, setFile2, setPreview2)} previewSrc={preview2} file={file2} title="Fingerprint 2"/>
        </div>
        
        <div className="text-center">
            <button 
              onClick={handleCompareClick} 
              disabled={!file1 || !file2 || loading}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-8 py-3 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? 'Comparing...' : 'Compare Fingerprints'}
            </button>
        </div>

        {result && (
        <div className="mt-6 p-4 bg-white rounded-xl border border-blue-200">
          {result.error ? (
            <div className="flex items-center text-red-600">
              <XCircle className="h-5 w-5 mr-2" />
              <span className="font-semibold">{result.error}</span>
            </div>
          ) : (
            <div>
              <div className="flex items-center text-green-600 mb-3">
                <CheckCircle className="h-5 w-5 mr-2" />
                <span className="font-semibold">Analysis Complete</span>
              </div>
              <div className="text-sm text-slate-700 space-y-2">
                {Object.entries(result).map(([key, value]) => {
                  if (key === 'ai_analysis') {
                    return (
                       <div key={key} className="mt-4 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                          <h4 className="font-bold text-blue-800 mb-2">AI Analysis:</h4>
                          <p className="whitespace-pre-wrap font-sans text-slate-600 text-xs leading-relaxed">{value}</p>
                       </div>
                    )
                  }
                  if (key === 'path' || key === 'id') return null;
                  return (
                    <div key={key} className="flex justify-between items-center border-b border-slate-200 py-1">
                      <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span>
                      <span className="text-blue-600 font-semibold text-right">
                        {key.includes('percentage') ? `${parseFloat(value).toFixed(2)}%` : value.toString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// A functional ResearchPage component that receives state and handlers as props
const ResearchPage = ({ setShowResearchPage, handleUpload, handleCompare, handleCompareTwo, loading, uploadResult, compareResult, compareTwoResult }) => {
  const [researchTab, setResearchTab] = useState('classification');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 pt-20 px-4 pb-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <button
            onClick={() => setShowResearchPage(false)}
            className="mb-8 text-blue-600 hover:text-blue-800 flex items-center mx-auto transition-colors duration-300 group"
          >
            <ArrowDown className="h-5 w-5 mr-2 rotate-90 group-hover:rotate-45 transition-transform duration-300" />
            Back to Main Site
          </button>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Fingerprint Analysis Research
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 mx-auto rounded-full mb-8"></div>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Upload and analyze fingerprint images using our advanced pattern recognition system
          </p>
        </div>

        <div className="flex justify-center mb-16">
          <div className="bg-white/80 backdrop-blur-sm p-2 rounded-2xl border border-blue-200 shadow-lg">
            <button
              onClick={() => setResearchTab('classification')}
              className={`px-6 py-3 rounded-xl transition-all duration-300 font-semibold mx-1 ${
                researchTab === 'classification'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              <FileImage className="inline h-5 w-5 mr-2" />
              Pattern Classification
            </button>
            <button
              onClick={() => setResearchTab('database')}
              className={`px-6 py-3 rounded-xl transition-all duration-300 font-semibold mx-1 ${
                researchTab === 'database'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Search className="inline h-5 w-5 mr-2" />
              Database Comparison
            </button>
            <button
              onClick={() => setResearchTab('twoprint')}
              className={`px-6 py-3 rounded-xl transition-all duration-300 font-semibold mx-1 ${
                researchTab === 'twoprint'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Microscope className="inline h-5 w-5 mr-2" />
              Two-Print Comparison
            </button>
          </div>
        </div>

        <div className="animate-fade-in">
          {researchTab === 'classification' && (
            <div className="max-w-4xl mx-auto">
              <FileUploadCard
                title="Upload Fingerprint for Classification"
                description="Our AI system will analyze the ridge patterns and classify the fingerprint type"
                onFileSelect={handleUpload}
                loading={loading.upload}
                result={uploadResult}
              />
            </div>
          )}

          {researchTab === 'database' && (
            <div className="max-w-4xl mx-auto">
              <FileUploadCard
                title="Upload for Database Search"
                description="Search through our fingerprint database for similar patterns"
                onFileSelect={handleCompare}
                loading={loading.compare}
                result={compareResult}
              />
            </div>
          )}

          {researchTab === 'twoprint' && (
            <div className="max-w-4xl mx-auto">
              <TwoFileUploadCard
                title="Upload Two Fingerprints"
                description="Select two fingerprint images to compare their similarity percentage"
                onFileSelect={handleCompareTwo}
                loading={loading.compareTwo}
                result={compareTwoResult}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// Main App Component that manages state and renders the correct view
export default function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeTab, setActiveTab] = useState('patterns');
  const [activeSection, setActiveSection] = useState('home');
  
  const [showResearchPage, setShowResearchPage] = useState(false);

  // Centralized state for API results
  const [uploadResult, setUploadResult] = useState(null);
  const [compareResult, setCompareResult] = useState(null);
  const [compareTwoResult, setCompareTwoResult] = useState(null);
  
  const [loading, setLoading] = useState({
      upload: false,
      compare: false,
      compareTwo: false
  });
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setShowBackToTop(scrollY > 300);
      const sections = ['home', 'learn', 'about'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 150 && rect.bottom >= 150;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Central API call handler
  const handleApiCall = async (endpoint, formData, type) => {
    setLoading(prev => ({ ...prev, [type]: true }));
    let setResult;
    if (type === 'upload') setResult = setUploadResult;
    else if (type === 'compare') setResult = setCompareResult;
    else setResult = setCompareTwoResult;

    setResult(null); // Clear previous results

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }
      setResult(data);
    } catch (error) {
      setResult({ error: error.message });
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  // Specific handlers for each API endpoint
  const handleUpload = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    handleApiCall('/upload', formData, 'upload');
  };

  const handleCompare = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    handleApiCall('/compare', formData, 'compare');
  };

  const handleCompareTwo = (file1, file2) => {
    const formData = new FormData();
    formData.append('file1', file1);
    formData.append('file2', file2);
    handleApiCall('/compare_two', formData, 'compareTwo');
  };

  const fingerprintPatterns = [
    { name: 'Loop', imageUrl: 'https://imgs.search.brave.com/AOynCstGO_hWnMpJZDQkY8fNcz7UX6DqJHwWCx-cxo8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5zbGlkZXNoYXJl/Y2RuLmNvbS8xYXN0/c2VjdGlvbi0xMDA1/MDIwOTU0MzgtcGhw/YXBwMDIvODUvRmlu/Z2VycHJpbnQtQ2xh/c3NpZmljYXRpb24t/TG9vcC1QYXR0ZXJu/cy0xMS0zMjAuanBn', description: 'The most common fingerprint pattern, characterized by ridge lines that enter from one side, curve around, and exit from the same side.', characteristics: ['Ridge lines form a loop', 'One delta present', 'Core located in center of loop'], steps: ['Locate the delta point', 'Follow ridge lines', 'Identify loop formation', 'Confirm single exit point'] },
    { name: 'Whorl', imageUrl: 'https://imgs.search.brave.com/5hY2oo-gTyGajYeQikJeEvR-sHc_LaXWAzhsQkq6Sqc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5zbGlkZXNoYXJl/Y2RuLmNvbS8zYXJk/c2VjdGlvbi0xMDA1/MDYyMTE0NDEtcGhw/YXBwMDEvNzUvV2hv/cmwtUGF0dGVybnMt/NTItMjA0OC5qcGc', description: 'Circular or spiral ridge patterns that form complete circuits around a central point.', characteristics: ['Circular ridge patterns', 'Two deltas present', 'Complete circuits around core'], steps: ['Identify central core', 'Locate two delta points', 'Trace circular ridges', 'Confirm complete circuit'] },
    { name: 'Arch', imageUrl: 'https://imgs.search.brave.com/2FiN4YCSUMpPbFAOQS48hbdHUJOzPVZjmGkYlK7L59w/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5zbGlkZXNoYXJl/Y2RuLmNvbS8yYW5k/c2VjdGlvbi0xMDA1/MDIxMDE4NTYtcGhw/YXBwMDEvODUvRmlu/Z2VycHJpbnQtQ2xh/c3NpZmljYXRpb24t/QXJjaC1QYXR0ZXJu/cy02LTMyMC5qcGc', description: 'Ridge lines that enter from one side and flow across to the other side with a slight upward curve.', characteristics: ['Flowing ridge lines', 'No deltas', 'Wave-like pattern'], steps: ['Check for delta absence', 'Trace ridge flow', 'Identify arch formation', 'Confirm continuous flow'] },
    { name: 'Tented Arch', imageUrl: 'https://imgs.search.brave.com/FEt0MsI2alcxkGhX6K0wk2Ws3p38ef15SZgIFrh9aKg/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5zbGlkZXNoYXJl/Y2RuLmNvbS8yYW5k/c2VjdGlvbi0xMDA1/MDIxMDE4NTYtcGhw/YXBwMDEvODUvRmlu/Z2VycHJpbnQtQ2xh/c3NpZmljYXRpb24t/QXJjaC1QYXR0ZXJu/cy0xNi0zMjAuanBn', description: 'Similar to arch but with a more pronounced upward thrust and possible delta formation.', characteristics: ['Sharp upward angle', 'Possible delta present', 'More angular than plain arch'], steps: ['Look for sharp angle', 'Check for delta', 'Compare with plain arch', 'Identify thrust line'] }
  ];

  const extractionMethods = [
    { name: 'Powdering', imageUrl: 'https://placehold.co/600x400/E2E8F0/4A5568?text=Powdering', 
      description: `**Formula:** N/A (Physical Method)\n\n1. Used on non-porous surfaces like glass or metal.\n2. Fine powder is brushed over the area.\n3. Powder adheres to moisture and oils in the print.\n4. Excess powder is removed, revealing the pattern.\n5. The developed print is photographed or lifted with tape.` },
    { name: 'Cyanoacrylate Fuming', imageUrl: 'https://placehold.co/600x400/E2E8F0/4A5568?text=Fuming+Chamber', 
      description: `**Formula:** C₅H₅NO₂ (Super Glue)\n\n1. Used on non-porous surfaces like plastic or metal.\n2. Object is placed in a sealed chamber with super glue.\n3. Glue is heated, releasing fumes that polymerize on the print.\n4. Forms a stable, white, 3D model of the print.\n5. Can be enhanced with fluorescent dyes.` },
    { name: 'Iodine Fuming', imageUrl: 'https://placehold.co/600x400/E2E8F0/4A5568?text=Iodine+Fuming',
      description: `**Formula:** I₂ (Iodine)\n\n1. Effective on porous surfaces like paper and cardboard.\n2. Iodine crystals are heated and turn into a violet gas.\n3. The gas is absorbed by oils and fats in the print residue.\n4. Reveals a temporary, brownish-orange print.\n5. Must be photographed quickly as the print will fade.` },
    { name: 'Ninhydrin Method', imageUrl: 'https://placehold.co/600x400/E2E8F0/4A5568?text=Ninhydrin+Print',
      description: `**Formula:** C₉H₆O₄ (Ninhydrin)\n\n1. Highly effective on porous surfaces, especially paper.\n2. A ninhydrin solution is sprayed onto the surface.\n3. Reacts with amino acids present in fingerprint sweat.\n4. Produces a distinct purple-blue color ('Ruhemann's Purple').\n5. Development can be slow but is accelerated with heat.` }
  ];

  // Conditional rendering: Show ResearchPage or LandingPage
  if (showResearchPage) {
    return <ResearchPage 
        setShowResearchPage={setShowResearchPage}
        handleUpload={handleUpload}
        handleCompare={handleCompare}
        handleCompareTwo={handleCompareTwo}
        loading={loading}
        uploadResult={uploadResult}
        compareResult={compareResult}
        compareTwoResult={compareTwoResult}
    />;
  }

  // Landing Page View
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 text-slate-800 relative overflow-x-hidden" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <div className="fixed inset-0 opacity-10 pointer-events-none"><div className="absolute inset-0 bg-gradient-to-br from-blue-200/30 via-cyan-200/30 to-teal-200/30"></div><div className="absolute top-1/4 left-1/4 w-64 h-64 border-2 border-blue-400/20 rounded-full animate-pulse floating"></div><div className="absolute top-3/4 right-1/4 w-48 h-48 border-2 border-cyan-400/20 rounded-full animate-pulse floating-delayed"></div><div className="absolute top-1/2 left-1/2 w-32 h-32 border-2 border-teal-400/20 rounded-full animate-pulse floating-slow"></div></div>
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-blue-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-2"><Fingerprint className="h-6 w-6 text-blue-600" /><span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">FPI</span></div>
          <nav className="flex items-center space-x-6"><button onClick={() => scrollToSection('home')} className={`font-semibold transition-colors duration-300 ${activeSection === 'home' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>HOME</button><button onClick={() => scrollToSection('learn')} className={`font-semibold transition-colors duration-300 ${activeSection === 'learn' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>LEARN</button><button onClick={() => scrollToSection('about')} className={`font-semibold transition-colors duration-300 ${activeSection === 'about' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>ABOUT</button><button onClick={() => setShowResearchPage(true)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">RESEARCH</button></nav>
        </div>
      </div>
      <section id="home" className="min-h-screen flex items-center justify-center px-4 relative pt-16">
        <div className="text-center max-w-6xl mx-auto">
          <div className="animate-fade-in-up">
            <div className="mb-8 relative"><div className="inline-block relative"><Fingerprint className="h-24 w-24 text-blue-600 mx-auto animate-pulse" /><div className="absolute inset-0 h-24 w-24 border-4 border-blue-300/50 rounded-full animate-ping"></div><div className="absolute inset-2 h-20 w-20 border-2 border-cyan-400/30 rounded-full animate-ping animation-delay-500"></div></div></div>
            <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent animate-text-shimmer">Fingerprint Pattern Identifier</h1>
            <p className="text-xl md:text-2xl text-slate-600 mb-8 leading-relaxed animate-fade-in-up animation-delay-300">A web tool to learn, analyze, and explore various fingerprint patterns — essential for biometrics, forensics, and identity recognition.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animation-delay-500"><button onClick={() => scrollToSection('learn')} className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 group">Get Started <ArrowDown className="inline ml-2 h-5 w-5 group-hover:animate-bounce" /></button><button onClick={() => scrollToSection('about')} className="border-2 border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105">Learn More</button></div>
          </div>
          <div className="mt-16 relative animate-fade-in-up animation-delay-700"><div className="flex justify-center items-center space-x-8"><div className="relative"><div className="w-20 h-20 border-3 border-blue-400/60 rounded-full animate-spin-slow"></div><Zap className="absolute inset-0 m-auto h-8 w-8 text-blue-500 animate-pulse" /></div><div className="relative"><div className="w-16 h-16 border-3 border-cyan-400/60 rounded-full animate-spin-reverse"></div><Eye className="absolute inset-0 m-auto h-6 w-6 text-cyan-500 animate-pulse animation-delay-300" /></div><div className="relative"><div className="w-12 h-12 border-3 border-teal-400/60 rounded-full animate-spin-slow"></div><Search className="absolute inset-0 m-auto h-4 w-4 text-teal-500 animate-pulse animation-delay-600" /></div></div></div>
        </div>
      </section>
      <section id="learn" className="min-h-screen py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-fade-in-up"><h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Learn Fingerprint Patterns</h2><div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 mx-auto rounded-full"></div></div>
          <div className="flex justify-center mb-16 animate-fade-in-up animation-delay-300">
            <div className="bg-white/70 backdrop-blur-sm p-1 rounded-xl border border-blue-200 shadow-lg"><button onClick={() => setActiveTab('patterns')} className={`px-8 py-4 rounded-lg transition-all duration-300 font-semibold ${activeTab === 'patterns' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105' : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'}`}><BookOpen className="inline h-5 w-5 mr-2" />Fingerprint Patterns</button><button onClick={() => setActiveTab('methods')} className={`px-8 py-4 rounded-lg transition-all duration-300 font-semibold ${activeTab === 'methods' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105' : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'}`}><Microscope className="inline h-5 w-5 mr-2" />Extraction Methods</button></div>
          </div>
          <div className="animate-fade-in">
            {activeTab === 'patterns' && (<div className="grid lg:grid-cols-2 gap-8">{fingerprintPatterns.map((pattern, index) => (<div key={pattern.name} className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-blue-200 hover:border-blue-400 transition-all duration-500 hover:transform hover:scale-102 group shadow-lg hover:shadow-xl animate-fade-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="flex items-center mb-4"><h3 className="text-3xl font-bold text-blue-600">{pattern.name}</h3></div>
                <div className="mb-6 rounded-lg overflow-hidden border border-slate-200 shadow-inner">
                    <img src={pattern.imageUrl} alt={pattern.name} className="w-full h-48 object-cover" />
                </div>
                <p className="text-slate-600 mb-6 leading-relaxed text-lg">{pattern.description}</p>
                <div className="mb-6">
                    <h4 className="text-xl font-semibold text-blue-600 mb-3 flex items-center"><div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>Characteristics:</h4>
                    <ul className="text-slate-600 space-y-2">{pattern.characteristics.map((char, i) => (<li key={i} className="flex items-center text-lg"><div className="w-2 h-2 bg-cyan-400 rounded-full mr-3 animate-pulse"></div>{char}</li>))}</ul>
                </div>
                <div>
                    <h4 className="text-xl font-semibold text-teal-600 mb-3 flex items-center"><div className="w-2 h-2 bg-teal-500 rounded-full mr-3"></div>Identification Steps:</h4>
                    <ol className="text-slate-600 space-y-2">{pattern.steps.map((step, i) => (<li key={i} className="flex items-center text-lg"><span className="w-8 h-8 bg-gradient-to-r from-teal-400 to-cyan-500 text-white text-sm rounded-full flex items-center justify-center mr-3 flex-shrink-0 font-semibold">{i + 1}</span>{step}</li>))}</ol>
                </div>
            </div>))}</div>)}
            {activeTab === 'methods' && (<div className="grid lg:grid-cols-2 gap-8">{extractionMethods.map((method, index) => (<div key={method.name} className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-blue-200 hover:border-blue-400 transition-all duration-500 hover:transform hover:scale-102 group shadow-lg hover:shadow-xl animate-fade-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="flex items-center mb-4"><h3 className="text-2xl font-bold text-blue-600">{method.name}</h3></div>
                <div className="mb-4 rounded-lg overflow-hidden border border-slate-200 shadow-inner">
                    <img src={method.imageUrl} alt={method.name} className="w-full h-40 object-cover" />
                </div>
                <div className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap font-sans">{method.description}</div>
            </div>))}</div>)}
          </div>
        </div>
      </section>
      <section id="about" className="min-h-screen flex items-center justify-center py-20 px-4">
        <div className="max-w-5xl mx-auto text-center animate-fade-in-up"><h2 className="text-5xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">About Fingerprint Analysis</h2><div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 mx-auto rounded-full mb-12"></div><div className="bg-white/70 backdrop-blur-sm rounded-2xl p-12 border border-blue-200 shadow-xl"><div className="mb-8"><div className="inline-block p-4 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full"><Search className="h-16 w-16 text-blue-600" /></div></div><p className="text-xl text-slate-600 leading-relaxed">Fingerprint analysis is a cornerstone of biometric identification. Unique ridge patterns on human fingers allow experts to match identities and solve crimes. This website provides a learning platform to identify and understand these patterns for educational and research purposes.</p></div></div>
      </section>
      {showBackToTop && (<button onClick={scrollToTop} className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 z-40 animate-bounce-subtle"><ChevronUp className="h-6 w-6" /></button>)}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes text-shimmer { 0%, 100% { background-position: 200% center; } 50% { background-position: -200% center; } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spin-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes floating { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
        @keyframes floating-delayed { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
        @keyframes floating-slow { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        @keyframes bounce-subtle { 0%, 100% { transform: translateY(0px); } 50% { translateY(-5px); } }
        .animate-fade-in-up { animation: fade-in-up 1s ease-out; }
        .animate-text-shimmer { background-size: 400% 400%; animation: text-shimmer 3s ease-in-out infinite; }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        .animate-spin-reverse { animation: spin-reverse 6s linear infinite; }
        .floating { animation: floating 6s ease-in-out infinite; }
        .floating-delayed { animation: floating-delayed 8s ease-in-out infinite; }
        .floating-slow { animation: floating-slow 10s ease-in-out infinite; }
        .animate-bounce-subtle { animation: bounce-subtle 2s ease-in-out infinite; }
        .animation-delay-300 { animation-delay: 0.3s; }
        .animation-delay-500 { animation-delay: 0.5s; }
        .animation-delay-600 { animation-delay: 0.6s; }
        .animation-delay-700 { animation-delay: 0.7s; }
        .hover\\:scale-102:hover { transform: scale(1.02); }
        .border-3 { border-width: 3px; }
      `}</style>
    </div>
  );
};





