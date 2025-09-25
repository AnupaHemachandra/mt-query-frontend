import React, { useState, useRef, useEffect } from "react";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";

interface Subject {
  id: number;
  name: string;
  description: string;
  documentCount: number;
}

interface Document {
  id: number;
  name: string;
  subjectId: number;
  uploadDate: string;
  size: string;
  type: string;
}

const DocumentsDashboard: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 1, name: "Machine Learning", description: "AI and ML research papers", documentCount: 15 },
    { id: 2, name: "Web Development", description: "Frontend and backend guides", documentCount: 8 },
    { id: 3, name: "Data Science", description: "Analytics and statistics", documentCount: 12 },
  ]);

  const [documents, setDocuments] = useState<Document[]>([
    { id: 1, name: "Introduction to Neural Networks.pdf", subjectId: 1, uploadDate: "2024-01-15", size: "2.3 MB", type: "PDF" },
    { id: 2, name: "React Best Practices.docx", subjectId: 2, uploadDate: "2024-01-20", size: "1.8 MB", type: "DOCX" },
    { id: 3, name: "Statistical Analysis Methods.pdf", subjectId: 3, uploadDate: "2024-01-18", size: "3.1 MB", type: "PDF" },
    { id: 4, name: "Deep Learning Fundamentals.pdf", subjectId: 1, uploadDate: "2024-01-22", size: "4.2 MB", type: "PDF" },
    { id: 5, name: "Vue.js Complete Guide.pdf", subjectId: 2, uploadDate: "2024-01-25", size: "2.7 MB", type: "PDF" },
  ]);

  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateSubject, setShowCreateSubject] = useState(false);
  const [showQueryInterface, setShowQueryInterface] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [queryResult, setQueryResult] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [queryHistory, setQueryHistory] = useState<Array<{
    id: number;
    query: string;
    result: string;
    timestamp: string;
    documents: string[];
  }>>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historySearchTerm, setHistorySearchTerm] = useState("");
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [editingDocument, setEditingDocument] = useState<number | null>(null);
  const [editDocumentName, setEditDocumentName] = useState("");
  const [showQueryModal, setShowQueryModal] = useState(false);
  const [selectedReference, setSelectedReference] = useState<string | null>(null);
  const [showDocumentsInQuery, setShowDocumentsInQuery] = useState(false);
  const [isQueryLoading, setIsQueryLoading] = useState(false);
  const [showQuestionInput, setShowQuestionInput] = useState(true);
  const [conversationHistory, setConversationHistory] = useState<Array<{
    id: number;
    query: string;
    answer: string;
    timestamp: string;
    documents: string[];
  }>>([]);
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const conversationEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory]);

  const filteredDocuments = documents.filter(doc => {
    const matchesSubject = !selectedSubject || doc.subjectId === selectedSubject.id;
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const handleCreateSubject = (name: string, description: string) => {
    const newSubject: Subject = {
      id: Date.now(),
      name,
      description,
      documentCount: 0
    };
    setSubjects([...subjects, newSubject]);
    setShowCreateSubject(false);
  };

  const handleDeleteSubject = (id: number) => {
    setSubjects(subjects.filter(s => s.id !== id));
    if (selectedSubject?.id === id) {
      setSelectedSubject(null);
    }
  };

  const handleDocumentSelect = (docId: number) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleQuery = async () => {
    if (!query.trim()) return;
    
    // Start loading animation
    setIsQueryLoading(true);
    setShowQuestionInput(false);
    
    // Simulate API call to knowledge base
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const selectedDocs = selectedDocuments.length > 0 
      ? documents.filter(doc => selectedDocuments.includes(doc.id))
      : filteredDocuments;
    
    const docNames = selectedDocs.map(doc => doc.name);
    const answer = "Based on the selected documents, here's what I found regarding your question. The answer combines information from all the relevant documents to provide a comprehensive response.";
    const result = `Query: "${query}"\n\nSearching in documents: ${docNames.join(", ")}\n\nResult: ${answer}`;
    
    // Create conversation entry
    const conversationEntry = {
      id: Date.now(),
      query: query,
      answer: answer,
      timestamp: new Date().toLocaleString(),
      documents: docNames
    };
    
    // Add to conversation history
    setConversationHistory(prev => [...prev, conversationEntry]);
    
    // Set current conversation ID if this is the first question
    if (currentConversationId === null) {
      setCurrentConversationId(conversationEntry.id);
    }
    
    // Add to query history for backward compatibility
    const newQuery = {
      id: conversationEntry.id,
      query: query,
      result: result,
      timestamp: conversationEntry.timestamp,
      documents: docNames
    };
    setQueryHistory([newQuery, ...queryHistory]);
    
    // Clear current query input
    setQuery("");
    
    // Stop loading animation
    setIsQueryLoading(false);
    
    // Show question input for follow-up
    setShowQuestionInput(true);
  };

  const clearQueryResult = () => {
    setQueryResult("");
    setQuery("");
    setSelectedDocuments([]);
    setShowQuestionInput(true);
    setIsQueryLoading(false);
    setConversationHistory([]);
    setCurrentConversationId(null);
  };

  const startNewConversation = () => {
    setConversationHistory([]);
    setCurrentConversationId(null);
    setQuery("");
    setShowQuestionInput(true);
  };

  const copyConversation = () => {
    const conversationText = conversationHistory.map(entry => 
      `Q: ${entry.query}\nA: ${entry.answer}\n`
    ).join('\n');
    
    navigator.clipboard.writeText(conversationText).then(() => {
      // You could add a toast notification here
      console.log('Conversation copied to clipboard');
    });
  };

  const loadQueryFromHistory = (historyItem: typeof queryHistory[0]) => {
    setQuery(historyItem.query);
    setQueryResult(historyItem.result);
    setShowHistory(false);
  };

  const clearQueryHistory = () => {
    setQueryHistory([]);
  };

  const handleDeleteDocument = (docId: number) => {
    const docToDelete = documents.find(doc => doc.id === docId);
    if (!docToDelete) return;
    
    // Remove document from documents array
    setDocuments(documents.filter(doc => doc.id !== docId));
    
    // Remove from selected documents if it was selected
    setSelectedDocuments(selectedDocuments.filter(id => id !== docId));
    
    // Update subject document count
    setSubjects(subjects.map(s => 
      s.id === docToDelete.subjectId 
        ? { ...s, documentCount: s.documentCount - 1 }
        : s
    ));
  };

  const handleEditDocument = (docId: number, newName: string) => {
    setDocuments(documents.map(doc => 
      doc.id === docId 
        ? { ...doc, name: newName }
        : doc
    ));
  };

  const startEditingDocument = (docId: number, currentName: string) => {
    setEditingDocument(docId);
    setEditDocumentName(currentName);
  };

  const saveEditDocument = () => {
    if (editingDocument && editDocumentName.trim()) {
      handleEditDocument(editingDocument, editDocumentName.trim());
      setEditingDocument(null);
      setEditDocumentName("");
    }
  };

  const cancelEditDocument = () => {
    setEditingDocument(null);
    setEditDocumentName("");
  };

  const filteredQueryHistory = queryHistory.filter(item => 
    item.query.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
    item.documents.some(doc => doc.toLowerCase().includes(historySearchTerm.toLowerCase()))
  );

  const getDocumentsForQuery = () => {
    if (selectedDocuments.length > 0) {
      return documents.filter(doc => selectedDocuments.includes(doc.id));
    } else {
      return filteredDocuments.slice(0, 5); // Top 5 documents
    }
  };

  const handleUploadDocument = (name: string, file: File) => {
    if (!selectedSubject) return;
    
    const newDocument: Document = {
      id: Date.now(),
      name,
      subjectId: selectedSubject.id,
      uploadDate: new Date().toISOString().split('T')[0],
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.type.split('/')[1].toUpperCase()
    };
    
    setDocuments([...documents, newDocument]);
    
    // Update subject document count
    setSubjects(subjects.map(s => 
      s.id === selectedSubject.id 
        ? { ...s, documentCount: s.documentCount + 1 }
        : s
    ));
    
    setShowUploadModal(false);
  };

  const handleUploadMultipleDocuments = (files: File[]) => {
    if (!selectedSubject) return;
    
    const newDocuments: Document[] = files.map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      subjectId: selectedSubject.id,
      uploadDate: new Date().toISOString().split('T')[0],
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.type.split('/')[1].toUpperCase()
    }));
    
    setDocuments([...documents, ...newDocuments]);
    
    // Update subject document count
    setSubjects(subjects.map(s => 
      s.id === selectedSubject.id 
        ? { ...s, documentCount: s.documentCount + files.length }
        : s
    ));
    
    setShowUploadModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex h-screen overflow-hidden">
        {/* Left Sidebar - Subjects */}
        <div className={`${showLeftPanel ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden bg-white/90 backdrop-blur-md shadow-2xl border-r border-gray-200/50 relative flex flex-col`}>
          {/* Subtle gradient overlay for professional edge */}
          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-l from-gray-100/60 to-transparent pointer-events-none z-10"></div>
          <div className="px-8 py-6 flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-rose-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">Subjects</h2>
              </div>
              <Button 
                onClick={() => setShowCreateSubject(true)}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-2 rounded-lg text-sm shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center"
              >
                <span className="mr-1.5">+</span>
                Create
              </Button>
            </div>

          <div className="flex-1 overflow-y-auto space-y-3 px-2">
            {subjects.map(subject => (
              <div
                key={subject.id}
                className={`p-4 rounded-xl cursor-pointer transition-all duration-300 group ${
                  selectedSubject?.id === subject.id
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xl transform scale-105'
                    : 'bg-white/70 hover:bg-white/90 hover:shadow-lg hover:scale-105 border border-white/20'
                }`}
                onClick={() => setSelectedSubject(subject)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{subject.name}</h3>
                    <p className={`text-sm ${selectedSubject?.id === subject.id ? 'text-emerald-100' : 'text-gray-600'}`}>
                      {subject.description}
                    </p>
                    <p className={`text-xs mt-1 ${selectedSubject?.id === subject.id ? 'text-emerald-200' : 'text-gray-500'}`}>
                      {subject.documentCount} documents
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSubject(subject.id);
                    }}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      selectedSubject?.id === subject.id 
                        ? 'text-red-200 hover:text-red-100 hover:bg-red-500/20' 
                        : 'text-red-500 hover:text-red-700 hover:bg-red-50'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {/* Header */}
          <div className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 border-l border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => setShowLeftPanel(!showLeftPanel)}
                  className="bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 p-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showLeftPanel ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </Button>
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    {selectedSubject ? selectedSubject.name : "Select a Subject"}
                  </h1>
                  <p className="text-gray-600">
                    {selectedSubject ? `${selectedSubject.documentCount} documents` : "Choose a subject to view documents"}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                {selectedSubject && (
                  <div className="relative group">
                    <Button 
                      onClick={() => setShowUploadModal(true)}
                      className="bg-gradient-to-r from-amber-600 to-amber-700 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Upload
                    </Button>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      Upload documents to this subject
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                )}
                <div className="relative group">
                  <Button 
                    onClick={() => setShowQueryInterface(!showQueryInterface)}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {showQueryInterface ? "Hide" : "Query"}
                  </Button>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {showQueryInterface ? "Hide query interface" : "Ask questions about documents"}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
                {showQueryInterface && (
                  <div className="relative group">
                    <Button 
                      onClick={() => setShowHistory(!showHistory)}
                      className="bg-gradient-to-r from-teal-600 to-teal-700 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      History
                    </Button>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      View your query history
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Welcome Section - When no subject is selected */}
          {!selectedSubject && (
            <div className="flex-1 flex items-center justify-center p-12 border-l border-gray-100/50">
              <div className="text-center max-w-md">
                <div className="w-32 h-32 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <svg className="w-16 h-16 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                  Welcome to MTQuery
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Select a subject from the left panel to view and manage documents, or create a new subject to get started with your knowledge base.
                </p>
              </div>
            </div>
          )}

          {/* Search Bar - Hidden when query interface is open */}
          {selectedSubject && !showQueryInterface && (
            <div className="p-6 bg-white/50 backdrop-blur-sm border-l border-gray-100/50">
              <div className="max-w-md">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Search Documents
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by document name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-4 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white/70 backdrop-blur-sm"
                  />
                  <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Documents Grid */}
          {selectedSubject && !showQueryInterface && (
            <div className="flex-1 p-6 overflow-y-auto border-l border-gray-100/50 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {filteredDocuments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
                    <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">No documents found</h3>
                  <p className="text-gray-600 text-center max-w-md mb-6">
                    {searchTerm ? 
                      `No documents match "${searchTerm}". Try adjusting your search terms.` : 
                      `This subject doesn't have any documents yet. Upload some documents to get started.`
                    }
                  </p>
                  {!searchTerm && (
                    <Button 
                      onClick={() => setShowUploadModal(true)}
                      className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Upload First Document
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredDocuments.map(doc => (
                  <div
                    key={doc.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group ${
                      selectedDocuments.includes(doc.id)
                        ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg'
                        : 'border-gray-200 bg-white/80 backdrop-blur-sm hover:border-blue-300 hover:shadow-md'
                    }`}
                    onClick={() => handleDocumentSelect(doc.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          selectedDocuments.includes(doc.id)
                            ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                            : 'bg-gradient-to-r from-gray-400 to-gray-500'
                        }`}>
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          {editingDocument === doc.id ? (
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={editDocumentName}
                                onChange={(e) => setEditDocumentName(e.target.value)}
                                className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                onKeyPress={(e) => e.key === 'Enter' && saveEditDocument()}
                                autoFocus
                              />
                              <button
                                onClick={saveEditDocument}
                                className="text-green-600 hover:text-green-800 p-1"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                              <button
                                onClick={cancelEditDocument}
                                className="text-red-600 hover:text-red-800 p-1"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <h3 className={`font-semibold mb-1 text-sm transition-colors duration-200 ${
                              selectedDocuments.includes(doc.id) ? 'text-blue-800' : 'text-gray-800 group-hover:text-blue-600'
                            }`}>
                              {doc.name}
                            </h3>
                          )}
                          <div className="flex items-center space-x-2 text-xs text-gray-600">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              doc.type === 'PDF' ? 'bg-red-100 text-red-700' :
                              doc.type === 'DOC' ? 'bg-blue-100 text-blue-700' :
                              doc.type === 'DOCX' ? 'bg-blue-100 text-blue-700' :
                              doc.type === 'TXT' ? 'bg-green-100 text-green-700' :
                              doc.type === 'MD' ? 'bg-purple-100 text-purple-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>{doc.type}</span>
                            <span className="text-gray-500">{doc.size}</span>
                          </div>
                        </div>
                      </div>
                      {selectedDocuments.includes(doc.id) && (
                        <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      {doc.uploadDate}
                    </p>
                    <div className="flex space-x-2">
                      <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors duration-200">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View
                      </button>
                      <button className="flex items-center space-x-1 text-green-600 hover:text-green-800 text-xs font-medium transition-colors duration-200">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download
                      </button>
                      <button 
                        onClick={() => startEditingDocument(doc.id, doc.name)}
                        className="flex items-center space-x-1 text-purple-600 hover:text-purple-800 text-xs font-medium transition-colors duration-200"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="flex items-center space-x-1 text-red-600 hover:text-red-800 text-xs font-medium transition-colors duration-200"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Query Interface */}
          {showQueryInterface && (
            <div className="flex-1 border-t border-white/20 border-l border-gray-100/50 bg-white/80 backdrop-blur-md shadow-xl p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Query Documents</h3>
                </div>
                <div className="flex space-x-3">
                  {queryResult && (
                    <Button 
                      onClick={clearQueryResult}
                      className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Clear
                    </Button>
                  )}
                  {queryHistory.length > 0 && (
                    <Button 
                      onClick={() => setShowHistory(!showHistory)}
                      className="bg-gradient-to-r from-violet-500 to-violet-600 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {showHistory ? "Hide" : "History"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Query History Panel */}
              {showHistory && (
                <div className="mb-6 p-6 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border border-white/20 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h4 className="font-bold text-gray-800">Query History</h4>
                    </div>
                    <Button 
                      onClick={clearQueryHistory}
                      className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Clear All
                    </Button>
                  </div>
                  
                  {/* History Search */}
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Search History
                    </label>
                    <div className="relative max-w-md">
                      <input
                        type="text"
                        placeholder="Search queries or documents..."
                        value={historySearchTerm}
                        onChange={(e) => setHistorySearchTerm(e.target.value)}
                        className="w-full p-4 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white/70 backdrop-blur-sm"
                      />
                      <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-3">
                    {queryHistory.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="text-gray-500 text-sm">No query history yet</p>
                      </div>
                    ) : filteredQueryHistory.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </div>
                        <p className="text-gray-500 text-sm">No queries match your search</p>
                      </div>
                    ) : (
                      filteredQueryHistory.map((item) => (
                        <div 
                          key={item.id}
                          className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 cursor-pointer hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-lg transition-all duration-300 group"
                          onClick={() => loadQueryFromHistory(item)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-800 truncate group-hover:text-blue-600 transition-colors duration-200">
                                {historySearchTerm ? (
                                  <span dangerouslySetInnerHTML={{
                                    __html: item.query.replace(
                                      new RegExp(`(${historySearchTerm})`, 'gi'),
                                      '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                                    )
                                  }} />
                                ) : (
                                  item.query
                                )}
                              </p>
                              <p className="text-xs text-gray-500 mt-2 flex items-center space-x-2">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{item.timestamp} • {item.documents.length} document{item.documents.length > 1 ? 's' : ''}</span>
                              </p>
                              {item.documents.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-gray-400 flex items-center space-x-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span>Documents: {item.documents.slice(0, 2).join(', ')}
                                    {item.documents.length > 2 && ` +${item.documents.length - 2} more`}</span>
                                  </p>
                                </div>
                              )}
                            </div>
                            <svg className="w-5 h-5 text-gray-400 ml-3 group-hover:text-blue-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  {queryHistory.length > 0 && (
                    <div className="mt-3 text-xs text-gray-500 text-center">
                      Showing {filteredQueryHistory.length} of {queryHistory.length} queries
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-6">
                {/* Documents Section for Query */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200/50">
                  <button
                    onClick={() => setShowDocumentsInQuery(!showDocumentsInQuery)}
                    className="w-full flex items-center justify-between p-3 bg-white/70 rounded-lg border border-white/20 hover:bg-white/90 transition-all duration-200 group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-800">
                          {selectedDocuments.length > 0 
                            ? `${selectedDocuments.length} selected document${selectedDocuments.length > 1 ? 's' : ''}`
                            : `Top 5 documents from ${selectedSubject?.name || 'selected subject'}`
                          }
                        </p>
                        <p className="text-sm text-gray-500">
                          {selectedDocuments.length > 0 
                            ? 'Click to view selected documents'
                            : 'Click to view documents being queried'
                          }
                        </p>
                      </div>
                    </div>
                    <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showDocumentsInQuery ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showDocumentsInQuery && (
                    <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
                      {getDocumentsForQuery().map((doc, index) => (
                        <div key={doc.id} className="p-3 bg-white/80 rounded-lg border border-white/20">
                          <div className="flex items-center space-x-3">
                            <div className="w-6 h-6 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full flex items-center justify-center">
                              <span className="text-white font-semibold text-xs">{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-800 text-sm">{doc.name}</p>
                              <p className="text-xs text-gray-500">{doc.type} • {doc.size}</p>
                            </div>
                            {selectedDocuments.includes(doc.id) && (
                              <div className="w-5 h-5 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Question Input Section */}
                {showQuestionInput && (
                  <div className={`space-y-4 animate-fadeIn ${conversationHistory.length > 0 ? 'mt-6' : ''}`}>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        {conversationHistory.length > 0 ? 'Follow-up Question' : 'Your Question'}
                      </label>
                      <div className="relative">
                        <textarea
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder={conversationHistory.length > 0 ? 
                            "Ask a follow-up question..." : 
                            "Ask a question about the documents..."
                          }
                          className="w-full p-4 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white/70 backdrop-blur-sm resize-none"
                          rows={conversationHistory.length > 0 ? 2 : 4}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleQuery();
                            }
                          }}
                        />
                        <Button 
                          onClick={handleQuery}
                          disabled={!query.trim()}
                          className="absolute bottom-3 right-3 bg-gradient-to-r from-green-600 to-green-700 text-white p-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        </Button>
                      </div>
                      {conversationHistory.length > 0 && (
                        <p className="text-xs text-gray-500 mt-2">
                          Press Enter to send, Shift+Enter for new line
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Enhanced Loading Animation Section */}
                {isQueryLoading && (
                  <div className="space-y-6 animate-fadeIn">
                    {/* Question Submitted Animation */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200/50 shadow-lg">
                      <div className="flex items-center justify-center space-x-4 mb-4">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center animate-pulse">
                            <svg className="w-7 h-7 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                          </div>
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-ping"></div>
                        </div>
                        <div className="text-center">
                          <h3 className="font-bold text-gray-800 text-lg">Query Submitted</h3>
                          <p className="text-sm text-gray-600">Sending to knowledge base...</p>
                        </div>
                      </div>
                      <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-white/30 shadow-sm">
                        <p className="text-sm text-gray-700 italic font-medium">"{query}"</p>
                      </div>
                    </div>

                    {/* Processing Animation */}
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200/50 shadow-lg">
                      <div className="flex items-center justify-center space-x-4 mb-6">
                        <div className="relative">
                          <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                          <div className="absolute inset-0 w-12 h-12 border-4 border-transparent border-r-purple-400 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
                        </div>
                        <div className="text-center">
                          <h3 className="font-bold text-gray-800 text-lg">Processing</h3>
                          <p className="text-sm text-gray-600">Analyzing documents with AI...</p>
                        </div>
                      </div>
                      
                      {/* Enhanced progress indicators */}
                      <div className="space-y-3">
                        <div className="flex justify-center space-x-3">
                          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
                          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <div className="text-center">
                          <div className="inline-flex items-center space-x-2 text-xs text-purple-600">
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                            <span>Extracting key information...</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Answer Loading Animation */}
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200/50 shadow-lg">
                      <div className="flex items-center justify-center space-x-4 mb-6">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center animate-pulse">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full animate-ping"></div>
                        </div>
                        <div className="text-center">
                          <h3 className="font-bold text-gray-800 text-lg">Preparing Answer</h3>
                          <p className="text-sm text-gray-600">Synthesizing insights...</p>
                        </div>
                      </div>
                      
                      {/* Enhanced answer skeleton */}
                      <div className="space-y-3">
                        <div className="h-4 bg-green-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-green-200 rounded animate-pulse w-5/6"></div>
                        <div className="h-4 bg-green-200 rounded animate-pulse w-4/6"></div>
                        <div className="h-4 bg-green-200 rounded animate-pulse w-3/6"></div>
                      </div>
                      <div className="mt-4 text-center">
                        <div className="inline-flex items-center space-x-2 text-xs text-green-600">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span>Generating comprehensive response...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Latest Exchange Section */}
                {conversationHistory.length > 0 && (
                  <div className="mt-6 space-y-4">
                    {/* Latest Exchange Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <h4 className="font-bold text-gray-800">Latest Exchange</h4>
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full flex items-center">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Just Now
                        </span>
                      </div>
                    </div>

                    {/* Latest Question and Answer */}
                    {(() => {
                      const latestEntry = conversationHistory[conversationHistory.length - 1];
                      return (
                        <div className="space-y-4 animate-slideUp">
                          {/* Latest User Question */}
                          <div className="flex justify-end">
                            <div className="max-w-3xl bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-2xl rounded-br-md shadow-lg ring-2 ring-blue-300">
                              <div className="flex items-start space-x-3">
                                <div className="flex-1">
                                  <p className="font-medium">{latestEntry.query}</p>
                                </div>
                                <div className="w-6 h-6 bg-blue-300 rounded-full flex items-center justify-center flex-shrink-0">
                                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Latest AI Answer */}
                          <div className="flex justify-start">
                            <div className="max-w-3xl bg-white border-2 border-green-200 p-4 rounded-2xl rounded-bl-md shadow-lg ring-2 ring-green-100">
                              <div className="flex items-start space-x-3">
                                <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                  </svg>
                                </div>
                                <div className="flex-1">
                                  <p className="text-gray-700 leading-relaxed">{latestEntry.answer}</p>
                                  <div className="mt-2 flex items-center justify-between">
                                    <span className="text-xs text-green-600 font-medium">
                                      🆕 {latestEntry.timestamp}
                                    </span>
                                    <Button 
                                      onClick={() => setShowQueryModal(true)}
                                      className="text-xs text-green-600 hover:text-green-800 font-medium"
                                    >
                                      View Details
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Full Conversation History */}
                {conversationHistory.length > 1 && (
                  <div className="mt-8 space-y-4">
                    {/* Conversation Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <h4 className="font-bold text-gray-800">Conversation History</h4>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          {conversationHistory.length - 1} previous {conversationHistory.length === 2 ? 'exchange' : 'exchanges'}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          onClick={copyConversation}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy
                        </Button>
                        <Button 
                          onClick={startNewConversation}
                          className="bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          New Chat
                        </Button>
                        <Button 
                          onClick={clearQueryResult}
                          className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-3 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Clear
                        </Button>
                      </div>
                    </div>

                    {/* Previous Conversation Messages */}
                    <div className="space-y-4 max-h-64 overflow-y-auto border border-gray-200 rounded-xl p-4 bg-gray-50/50" style={{scrollBehavior: 'smooth'}}>
                      {conversationHistory.slice(0, -1).map((entry, index) => (
                        <div key={entry.id} className="space-y-3">
                          {/* User Question */}
                          <div className="flex justify-end">
                            <div className="max-w-3xl bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-2xl rounded-br-md shadow-md">
                              <div className="flex items-start space-x-3">
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{entry.query}</p>
                                </div>
                                <div className="w-5 h-5 bg-blue-400 rounded-full flex items-center justify-center flex-shrink-0">
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* AI Answer */}
                          <div className="flex justify-start">
                            <div className="max-w-3xl bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-md shadow-md">
                              <div className="flex items-start space-x-3">
                                <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                  </svg>
                                </div>
                                <div className="flex-1">
                                  <p className="text-gray-700 leading-relaxed text-sm">{entry.answer}</p>
                                  <div className="mt-2 flex items-center justify-between">
                                    <span className="text-xs text-gray-500">{entry.timestamp}</span>
                                    <Button 
                                      onClick={() => setShowQueryModal(true)}
                                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                      View Details
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {/* Auto-scroll anchor */}
                      <div ref={conversationEndRef} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Query Details Modal */}
      {showQueryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">Query Details</h2>
                </div>
                <Button 
                  onClick={() => setShowQueryModal(false)}
                  className="bg-gradient-to-r from-gray-500 to-gray-600 text-white p-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-6">
                {/* Query Section */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200/50">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Query
                  </h3>
                  <p className="text-gray-700">{query}</p>
                </div>

                {/* Answer Section */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200/50">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Answer
                  </h3>
                  <p className="text-gray-700 leading-relaxed">{queryResult}</p>
                </div>

                {/* References Section */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    References
                  </h3>
                  <div className="space-y-2">
                    {selectedDocuments.length > 0 ? (
                      documents.filter(doc => selectedDocuments.includes(doc.id)).map((doc, index) => (
                        <button
                          key={doc.id}
                          onClick={() => setSelectedReference(selectedReference === doc.name ? null : doc.name)}
                          className="w-full text-left p-3 bg-white/70 rounded-lg border border-white/20 hover:bg-white/90 transition-all duration-200 group"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                                <span className="text-white font-semibold text-sm">{index + 1}</span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">{doc.name}</p>
                                <p className="text-sm text-gray-500">{doc.type} • {doc.size}</p>
                              </div>
                            </div>
                            <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${selectedReference === doc.name ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                          {selectedReference === doc.name && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <p className="text-sm text-gray-600 leading-relaxed">
                                This is the relevant content from {doc.name} that supports the answer. 
                                The document contains detailed information about the topic and provides 
                                specific examples and explanations that help answer the query.
                              </p>
                            </div>
                          )}
                        </button>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No specific documents were selected for this query.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Create Subject Modal */}
      {showCreateSubject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Subject</h3>
            <CreateSubjectForm 
              onSubmit={handleCreateSubject}
              onCancel={() => setShowCreateSubject(false)}
            />
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && selectedSubject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              Upload Document to "{selectedSubject.name}"
            </h3>
            <UploadDocumentForm 
              onSubmit={handleUploadDocument}
              onSubmitMultiple={handleUploadMultipleDocuments}
              onCancel={() => setShowUploadModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface CreateSubjectFormProps {
  onSubmit: (name: string, description: string) => void;
  onCancel: () => void;
}

interface UploadDocumentFormProps {
  onSubmit: (name: string, file: File) => void;
  onSubmitMultiple: (files: File[]) => void;
  onCancel: () => void;
}

const CreateSubjectForm: React.FC<CreateSubjectFormProps> = ({ onSubmit, onCancel }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && description.trim()) {
      onSubmit(name, description);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Subject Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter subject name"
        required
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter subject description"
          className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
          rows={3}
          required
        />
      </div>
      <div className="flex space-x-3">
        <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transition-all duration-200">
          Create Subject
        </Button>
        <Button type="button" onClick={onCancel} className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200">
          Cancel
        </Button>
      </div>
    </form>
  );
};

const UploadDocumentForm: React.FC<UploadDocumentFormProps> = ({ onSubmit, onSubmitMultiple, onCancel }) => {
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploadMode, setUploadMode] = useState<'single' | 'multiple'>('single');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadMode === 'single') {
      if (name.trim() && file) {
        onSubmit(name, file);
      }
    } else {
      if (files.length > 0) {
        onSubmitMultiple(files);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files).slice(0, 10); // Limit to 10 files
      
      if (uploadMode === 'single') {
        const droppedFile = droppedFiles[0];
        setFile(droppedFile);
        if (!name.trim()) {
          setName(droppedFile.name);
        }
      } else {
        setFiles(droppedFiles);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files).slice(0, 10); // Limit to 10 files
      
      if (uploadMode === 'single') {
        const selectedFile = selectedFiles[0];
        setFile(selectedFile);
        if (!name.trim()) {
          setName(selectedFile.name);
        }
      } else {
        setFiles(selectedFiles);
      }
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setFiles([]);
    setFile(null);
    setName("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Upload Mode Toggle */}
      <div className="flex space-x-4 mb-4">
        <button
          type="button"
          onClick={() => setUploadMode('single')}
          className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
            uploadMode === 'single'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
              : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 hover:from-gray-300 hover:to-gray-400'
          }`}
        >
          Single File
        </button>
        <button
          type="button"
          onClick={() => setUploadMode('multiple')}
          className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
            uploadMode === 'multiple'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
              : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 hover:from-gray-300 hover:to-gray-400'
          }`}
        >
          Multiple Files (Max 10)
        </button>
      </div>

      {uploadMode === 'single' && (
        <Input
          label="Document Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter document name"
          required
        />
      )}
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload File
        </label>
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {uploadMode === 'single' ? (
            file ? (
              <div className="space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="font-medium text-gray-800">{file.name}</p>
                <p className="text-sm text-gray-600">
                  {(file.size / (1024 * 1024)).toFixed(1)} MB
                </p>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-gray-600">
                  Drag and drop your file here, or{' '}
                  <label className="text-blue-600 hover:text-blue-700 cursor-pointer">
                    browse
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt,.md"
                    />
                  </label>
                </p>
                <p className="text-xs text-gray-500">
                  Supports PDF, DOC, DOCX, TXT, MD files
                </p>
              </div>
            )
          ) : (
            files.length > 0 ? (
              <div className="space-y-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="font-medium text-gray-800">
                  {files.length} file{files.length > 1 ? 's' : ''} selected
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded text-sm">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{file.name}</p>
                        <p className="text-gray-600">
                          {(file.size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={clearAllFiles}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Clear all files
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-gray-600">
                  Drag and drop your files here, or{' '}
                  <label className="text-blue-600 hover:text-blue-700 cursor-pointer">
                    browse
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt,.md"
                      multiple
                    />
                  </label>
                </p>
                <p className="text-xs text-gray-500">
                  Supports PDF, DOC, DOCX, TXT, MD files (Max 10 files)
                </p>
              </div>
            )
          )}
        </div>
      </div>
      
      <div className="flex space-x-3">
        <Button 
          type="submit" 
          className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transition-all duration-200" 
          disabled={
            uploadMode === 'single' 
              ? (!file || !name.trim())
              : files.length === 0
          }
        >
          {uploadMode === 'single' ? 'Upload Document' : `Upload ${files.length} Document${files.length > 1 ? 's' : ''}`}
        </Button>
        <Button type="button" onClick={onCancel} className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default DocumentsDashboard;
