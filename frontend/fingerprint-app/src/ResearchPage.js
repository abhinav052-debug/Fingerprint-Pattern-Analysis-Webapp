import React, { useState } from 'react';
import { Search, Microscope, ArrowDown, Upload, FileImage, CheckCircle, XCircle, Zap } from 'lucide-react';

// This card component is used by the ResearchPage
const FileUploadCard = ({ title, description, onFileSelect, loading, result, multiple = false }) => {
  const [dragOver, setDragOver] = useState(false);
  
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (multiple && files.length >= 2) {
      onFileSelect(files[0], files[1]);
    } else if (!multiple && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    if (multiple && files.length >= 2) {
      onFileSelect(files[0], files[1]);
    } else if (!multiple && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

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
              accept="image/*"
              multiple={multiple}
              onChange={handleFileInput}
              disabled={loading}
            />
          </label>
        </div>
        <p className="text-slate-500">
          {multiple ? 'Select 2 files or drag and drop here' : 'Select a file or drag and drop here'}
        </p>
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
              <div className="text-sm text-slate-600 space-y-1">
                {Object.entries(result).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="font-medium capitalize">{key.replace('_', ' ')}:</span>
                    <span className="text-blue-600 font-semibold">{value.toString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// This component receives all state and functions as props from its parent
const ResearchPage = ({ 
  setShowResearchPage, 
  handleUpload, 
  handleCompare, 
  handleCompareTwo, 
  loading, 
  uploadResults, 
  compareResults, 
  compareTwoResults 
}) => {
  const [researchTab, setResearchTab] = useState('classification');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 pt-20 px-4">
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
                    onFileSelect={(file) => handleUpload(file, 'classification')}
                    loading={loading.classification}
                    result={uploadResults.classification}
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
                    result={compareResults}
                />
            </div>
          )}

          {researchTab === 'twoprint' && (
            <div className="max-w-4xl mx-auto">
                <FileUploadCard
                    title="Upload Two Fingerprints"
                    description="Select two fingerprint images to compare their similarity percentage"
                    onFileSelect={handleCompareTwo}
                    loading={loading.compareTwo}
                    result={compareTwoResults}
                    multiple={true}
                />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// This makes the component available for other files to import
export default ResearchPage;