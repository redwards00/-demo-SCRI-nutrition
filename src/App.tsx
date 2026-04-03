/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState, useMemo, useEffect, ErrorInfo, ReactNode } from 'react';
import { 
  Activity, 
  User, 
  Scale, 
  Ruler, 
  Calendar, 
  ChevronDown, 
  Settings2, 
  Flame, 
  Target, 
  TrendingDown, 
  TrendingUp, 
  Minus,
  Info,
  Edit3,
  Check,
  Trash2,
  AlertTriangle,
  History,
  BookOpen,
  Save,
  Clock,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Error Boundary ---

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if ((this as any).state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-rose-100 p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h2>
            <p className="text-slate-500 mb-6">
              The application encountered an unexpected error. Please try refreshing the page.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-olive text-white rounded-xl font-bold hover:bg-olive-dark transition-colors"
            >
              Refresh Page
            </button>
            {(this as any).state.error && (
              <pre className="mt-6 p-4 bg-slate-50 rounded-lg text-left text-xs text-slate-400 overflow-auto max-h-40">
                {(this as any).state.error.message}
              </pre>
            )}
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

// --- Types ---

type Sex = 'male' | 'female';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'extra';

interface UserData {
  age: number | null;
  sex: Sex | null;
  height: number | null; // in inches
  weight: number | null; // in lbs
  activityLevel: ActivityLevel | null;
}

interface Macros {
  protein: number; // percentage
  carbs: number;   // percentage
  fats: number;    // percentage
}

interface HistoryEntry {
  id: string;
  date: string;
  userData: UserData;
  results: {
    bmi: number;
    bmr: number;
    tdee: number;
  };
}

type AppView = 'calculator' | 'history' | 'resources';

// --- Constants ---

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  extra: 1.9,
};

const DEFAULT_MACROS: Macros = {
  protein: 30,
  carbs: 40,
  fats: 30,
};

// --- Components ---

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  icon?: any;
  key?: React.Key;
  action?: React.ReactNode;
}

const Card = ({ children, className = "", title, icon: Icon, action }: CardProps) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3 }}
    className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${className}`}
  >
    {title && (
      <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-5 h-5 text-olive" />}
          <h3 className="font-semibold text-slate-800">{title}</h3>
        </div>
        {action}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </motion.div>
);

const SelectField = ({ 
  label, 
  value, 
  onChange, 
  options, 
  icon: Icon 
}: { 
  label: string, 
  value: string | number | null, 
  onChange: (val: any) => void, 
  options: { label: string, value: any }[],
  icon: any
}) => (
  <div className="space-y-1.5">
    <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
      <Icon className="w-4 h-4" />
      {label}
    </label>
    <div className="relative">
      <select 
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)}
        className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-slate-900 focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive transition-all cursor-pointer"
      >
        <option value="">Make Selection</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
    </div>
  </div>
);

const HistoryView = ({ 
  history, 
  onDelete, 
  onSelect 
}: { 
  history: HistoryEntry[], 
  onDelete: (id: string) => void, 
  onSelect: (entry: HistoryEntry) => void 
}) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Calculation History</h2>
        <p className="text-slate-500">View and manage your previous health assessments</p>
      </div>
      <div className="bg-olive/10 px-4 py-2 rounded-xl">
        <span className="text-olive font-bold">{history.length} Entries</span>
      </div>
    </div>

    {history.length === 0 ? (
      <Card className="py-20 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <History className="w-8 h-8 text-slate-300" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">No history yet</h3>
        <p className="text-slate-500 max-w-xs mx-auto">
          Save your calculations to track your progress over time.
        </p>
      </Card>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {history.map((entry) => (
          <Card key={entry.id} className="group hover:border-olive/30 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="w-3 h-3" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{entry.date}</span>
              </div>
              <button 
                onClick={() => onDelete(entry.id)}
                className="p-1.5 hover:bg-rose-50 rounded-lg transition-colors text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-slate-50 rounded-lg p-2 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">BMI</p>
                <p className="text-sm font-bold text-slate-900">{entry.results.bmi.toFixed(1)}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">BMR</p>
                <p className="text-sm font-bold text-slate-900">{Math.round(entry.results.bmr)}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">TDEE</p>
                <p className="text-sm font-bold text-slate-900">{Math.round(entry.results.tdee)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="flex gap-3 text-[11px] text-slate-500">
                <span>{entry.userData.age}y</span>
                <span>{entry.userData.sex}</span>
                <span>{entry.userData.weight} lbs</span>
              </div>
              <button 
                onClick={() => onSelect(entry)}
                className="text-xs font-bold text-olive flex items-center gap-1 hover:gap-2 transition-all"
              >
                Load Profile <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    )}
  </div>
);

const ResourcesView = () => (
  <div className="space-y-8">
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-900">Health & Nutrition Resources</h2>
      <p className="text-slate-500">Trusted guides and tools to help you reach your health goals.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          title: "Nutrition Basics",
          desc: "Learn about macronutrients, micronutrients, and how to read nutrition labels.",
          icon: BookOpen,
          links: [
            { label: "FDA Nutrition Guide", url: "https://www.fda.gov/food/nutrition-education-resources-materials/how-understand-and-use-nutrition-facts-label" },
            { label: "MyPlate.gov", url: "https://www.myplate.gov" }
          ]
        },
        {
          title: "Exercise & Activity",
          desc: "Guidelines for physical activity and how to calculate your intensity levels.",
          icon: Activity,
          links: [
            { label: "CDC Physical Activity", url: "https://www.cdc.gov/physicalactivity/basics/index.htm" },
            { label: "WHO Guidelines", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" }
          ]
        },
        {
          title: "Calculators & Science",
          desc: "Deep dive into the formulas used for BMI, BMR, and metabolic health.",
          icon: Info,
          links: [
            { label: "Mifflin-St Jeor Study", url: "https://pubmed.ncbi.nlm.nih.gov/2305711/" },
            { label: "NIH BMI Calculator", url: "https://www.nhlbi.nih.gov/health/educational/lose_wt/BMI/bmicalc.htm" }
          ]
        }
      ].map((section, i) => (
        <Card key={i} title={section.title} icon={section.icon}>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            {section.desc}
          </p>
          <div className="space-y-3">
            {section.links.map((link, j) => (
              <a 
                key={j}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-olive-light group transition-colors"
              >
                <span className="text-sm font-bold text-slate-700 group-hover:text-olive">{link.label}</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-olive" />
              </a>
            ))}
          </div>
        </Card>
      ))}
    </div>

    <div className="bg-olive rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8">
      <div className="max-w-lg">
        <h3 className="text-2xl font-bold mb-2">Need a custom plan?</h3>
        <p className="text-olive-light/80">
          While this tool provides standard estimates, a registered dietitian can help you create a plan tailored to your specific medical history and lifestyle.
        </p>
      </div>
      <button className="px-8 py-4 bg-white text-olive font-bold rounded-2xl hover:shadow-xl transition-all whitespace-nowrap">
        Find a Dietitian
      </button>
    </div>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <CalculatorApp />
    </ErrorBoundary>
  );
}

function CalculatorApp() {
  // --- State ---
  const initialUserData: UserData = {
    age: 35,
    sex: 'male',
    height: 68,
    weight: null,
    activityLevel: null
  };

  const [view, setView] = useState<AppView>('calculator');
  const [userData, setUserData] = useState<UserData>(initialUserData);
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const saved = localStorage.getItem('vitalcalc_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('vitalcalc_history', JSON.stringify(history));
  }, [history]);

  const [macros, setMacros] = useState<Macros>(DEFAULT_MACROS);
  const [isEditingMacros, setIsEditingMacros] = useState(false);
  const [tempMacros, setTempMacros] = useState<Macros>(DEFAULT_MACROS);

  // --- Calculations ---

  const results = useMemo(() => {
    const { age, sex, height, weight, activityLevel } = userData;
    
    if (!age || !sex || !height || !weight || !activityLevel) {
      return { bmi: 0, bmr: 0, tdee: 0, incomplete: true };
    }

    // BMI (Imperial)
    const bmi = (weight / (height * height)) * 703;
    
    // BMR (Mifflin-St Jeor - converted to metric internally)
    const weightKg = weight * 0.453592;
    const heightCm = height * 2.54;
    const bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age) + (sex === 'male' ? 5 : -161);
    
    // TDEE
    const tdee = bmr * ACTIVITY_FACTORS[activityLevel];

    return { bmi, bmr, tdee, incomplete: false };
  }, [userData]);

  const calculateMacros = (calories: number, macroConfig: Macros) => {
    const proteinGrams = (calories * (macroConfig.protein / 100)) / 4;
    const carbsGrams = (calories * (macroConfig.carbs / 100)) / 4;
    const fatsGrams = (calories * (macroConfig.fats / 100)) / 9;
    const fiberGrams = (calories / 1000) * 14; // Standard recommendation: 14g per 1000kcal

    return {
      calories: Math.round(calories),
      protein: Math.round(proteinGrams),
      carbs: Math.round(carbsGrams),
      fats: Math.round(fatsGrams),
      fiber: Math.round(fiberGrams)
    };
  };

  const currentPlan = useMemo(() => calculateMacros(results.tdee, macros), [results.tdee, macros]);

  // --- Handlers ---

  const saveToHistory = () => {
    if (results.incomplete) return;
    const newEntry: HistoryEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleString(),
      userData: { ...userData },
      results: {
        bmi: results.bmi,
        bmr: results.bmr,
        tdee: results.tdee,
      },
    };
    setHistory(prev => [newEntry, ...prev]);
  };

  const deleteHistoryEntry = (id: string) => {
    setHistory(prev => prev.filter(entry => entry.id !== id));
  };

  const loadHistoryEntry = (entry: HistoryEntry) => {
    setUserData(entry.userData);
    setView('calculator');
  };

  const handleMacroSave = () => {
    const total = Number(tempMacros.protein) + Number(tempMacros.carbs) + Number(tempMacros.fats);
    if (total === 100) {
      setMacros(tempMacros);
      setIsEditingMacros(false);
    } else {
      alert("Macro percentages must total 100%");
    }
  };

  // --- Options Generators ---

  const ageOptions = Array.from({ length: 60 }, (_, i) => ({ label: `${i + 21}`, value: i + 21 }));
  const heightOptions = Array.from({ length: 21 }, (_, i) => {
    const totalInches = i + 60; // Start at 5'0" (60 inches)
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return { label: `${feet}' ${inches}"`, value: totalInches };
  });
  const weightOptions = Array.from({ length: 31 }, (_, i) => {
    const w = 100 + (i * 5);
    return { label: `${w} lbs`, value: w };
  });
  const sexOptions = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' }
  ];
  const activityOptions = [
    { label: 'Sedentary (Office job)', value: 'sedentary' },
    { label: 'Light (1-2 days/week)', value: 'light' },
    { label: 'Moderate (3-5 days/week)', value: 'moderate' },
    { label: 'Active (6-7 days/week)', value: 'active' },
    { label: 'Extra Active (Physical job)', value: 'extra' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-olive-light">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('calculator')}
          >
            <div className="w-10 h-10 bg-olive rounded-xl flex items-center justify-center shadow-lg shadow-olive/20 group-hover:scale-105 transition-transform">
              <Activity className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Randy's SmartFit: Health & Nutrition Planner</h1>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-500">
            <button 
              onClick={() => setView('calculator')}
              className={`${view === 'calculator' ? 'text-olive' : 'hover:text-slate-900'} transition-colors font-bold`}
            >
              Calculator
            </button>
            <button 
              onClick={() => setView('history')}
              className={`${view === 'history' ? 'text-olive' : 'hover:text-slate-900'} transition-colors font-bold`}
            >
              History
            </button>
            <button 
              onClick={() => setView('resources')}
              className={`${view === 'resources' ? 'text-olive' : 'hover:text-slate-900'} transition-colors font-bold`}
            >
              Resources
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view === 'calculator' && (
            <motion.div 
              key="calculator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              
              {/* Left Column: Inputs */}
              <div className="lg:col-span-4 space-y-6">
                <Card 
                  title="Your Profile" 
                  icon={User}
                  action={
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={saveToHistory}
                        disabled={results.incomplete}
                        className={`p-1.5 rounded-lg transition-colors ${
                          results.incomplete 
                          ? 'text-slate-200 cursor-not-allowed' 
                          : 'text-slate-400 hover:bg-olive-light hover:text-olive'
                        }`}
                        title="Save to history"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setUserData(initialUserData)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg transition-colors text-slate-400 hover:text-rose-500"
                        title="Reset all data"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  }
                >
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <SelectField 
                    label="Age" 
                    value={userData.age} 
                    onChange={(v) => setUserData(prev => ({ ...prev, age: Number(v) }))}
                    options={ageOptions}
                    icon={Calendar}
                  />
                  <SelectField 
                    label="Sex" 
                    value={userData.sex} 
                    onChange={(v) => setUserData(prev => ({ ...prev, sex: v as Sex }))}
                    options={sexOptions}
                    icon={User}
                  />
                </div>
                <SelectField 
                  label="Height" 
                  value={userData.height} 
                  onChange={(v) => setUserData(prev => ({ ...prev, height: Number(v) }))}
                  options={heightOptions}
                  icon={Ruler}
                />
                <SelectField 
                  label="Weight" 
                  value={userData.weight} 
                  onChange={(v) => setUserData(prev => ({ ...prev, weight: Number(v) }))}
                  options={weightOptions}
                  icon={Scale}
                />
                <SelectField 
                  label="Activity Level" 
                  value={userData.activityLevel} 
                  onChange={(v) => setUserData(prev => ({ ...prev, activityLevel: v as ActivityLevel }))}
                  options={activityOptions}
                  icon={Activity}
                />
              </div>
            </Card>

            <Card title="Basic Metrics" icon={Info} className="bg-olive-light border-olive/10">
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs font-semibold text-olive uppercase tracking-wider mb-1">BMI (Standard)</p>
                    <p className="text-3xl font-bold text-slate-900">{results.incomplete ? '---' : results.bmi.toFixed(1)}</p>
                  </div>
                  <div className="text-right">
                    {!results.incomplete && (
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                        results.bmi < 18.5 ? 'bg-blue-100 text-blue-700' :
                        results.bmi < 25 ? 'bg-green-100 text-green-700' :
                        results.bmi < 30 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {results.bmi < 18.5 ? 'Underweight' :
                         results.bmi < 25 ? 'Healthy' :
                         results.bmi < 30 ? 'Overweight' :
                         'Obese'}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="h-px bg-olive/10 w-full" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">BMR</p>
                    <p className="text-xl font-bold text-slate-900">{results.incomplete ? '---' : Math.round(results.bmr)} <span className="text-sm font-normal text-slate-400">kcal</span></p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">TDEE</p>
                    <p className="text-xl font-bold text-slate-900">{results.incomplete ? '---' : Math.round(results.tdee)} <span className="text-sm font-normal text-slate-400">kcal</span></p>
                  </div>
                </div>

                <div className="pt-4 space-y-3 border-t border-olive/10">
                  <div className="flex gap-3">
                    <div className="w-1 h-auto bg-olive/20 rounded-full shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-olive uppercase tracking-widest mb-0.5">BMI Explained</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Body Mass Index uses height and weight to estimate body fat and categorize weight status.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-1 h-auto bg-olive/20 rounded-full shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-olive uppercase tracking-widest mb-0.5">BMR Explained</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Basal Metabolic Rate is the calories burned at rest to maintain basic life functions.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-1 h-auto bg-olive/20 rounded-full shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-olive uppercase tracking-widest mb-0.5">TDEE Explained</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Total Daily Energy Expenditure is your maintenance calories, including all physical activity.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Macros & Goals */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header Menu: Daily Requirements & Macros */}
            <Card className="border-olive/20 ring-1 ring-olive/5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <Flame className="w-6 h-6 text-orange-500" />
                    Daily Caloric Requirements
                  </h2>
                  <p className="text-slate-500 text-sm">Based on your current maintenance needs</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-4xl font-black text-olive">{results.incomplete ? '---' : currentPlan.calories}</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Calories</p>
                  </div>
                  <button 
                    onClick={() => {
                      setTempMacros(macros);
                      setIsEditingMacros(!isEditingMacros);
                    }}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-olive"
                  >
                    <Settings2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {isEditingMacros ? (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-slate-50 rounded-xl p-6 mb-6 border border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-slate-800 flex items-center gap-2">
                        <Edit3 className="w-4 h-4" />
                        Adjust Macro Split (%)
                      </h4>
                      <div className={`text-sm font-bold ${
                        (Number(tempMacros.protein) + Number(tempMacros.carbs) + Number(tempMacros.fats)) === 100 
                        ? 'text-green-600' : 'text-red-500'
                      }`}>
                        Total: {Number(tempMacros.protein) + Number(tempMacros.carbs) + Number(tempMacros.fats)}%
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {(['protein', 'carbs', 'fats'] as const).map(macro => (
                        <div key={macro} className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase capitalize">{macro}</label>
                          <input 
                            type="number"
                            value={tempMacros[macro]}
                            onChange={(e) => setTempMacros(prev => ({ ...prev, [macro]: Number(e.target.value) }))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-olive/20 outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                      <button 
                        onClick={() => setIsEditingMacros(false)}
                        className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleMacroSave}
                        className="px-6 py-2 bg-olive text-white rounded-lg text-sm font-bold hover:bg-olive-dark transition-colors flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Apply Changes
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Protein', value: currentPlan.protein, color: 'bg-rose-500', icon: '🥩', unit: 'g' },
                  { label: 'Carbs', value: currentPlan.carbs, color: 'bg-amber-500', icon: '🍞', unit: 'g' },
                  { label: 'Fats', value: currentPlan.fats, color: 'bg-olive', icon: '🥑', unit: 'g' },
                  { label: 'Fiber', value: currentPlan.fiber, color: 'bg-emerald-500', icon: '🥗', unit: 'g' },
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:border-olive/20 transition-colors group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl">{item.icon}</span>
                      <div className={`w-2 h-2 rounded-full ${item.color}`} />
                    </div>
                    <p className="text-2xl font-black text-slate-900">{results.incomplete ? '---' : item.value}<span className="text-sm font-medium text-slate-400 ml-0.5">{results.incomplete ? '' : item.unit}</span></p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Final Output Column: Goals */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { 
                  title: 'Lose Weight', 
                  desc: '-1 lb / week', 
                  offset: -500, 
                  icon: TrendingDown, 
                  color: 'text-rose-600', 
                  bgColor: 'bg-rose-50',
                  borderColor: 'border-rose-100'
                },
                { 
                  title: 'Maintain', 
                  desc: 'Stay consistent', 
                  offset: 0, 
                  icon: Minus, 
                  color: 'text-olive', 
                  bgColor: 'bg-olive-light',
                  borderColor: 'border-olive/10'
                },
                { 
                  title: 'Gain Weight', 
                  desc: '+1 lb / week', 
                  offset: 500, 
                  icon: TrendingUp, 
                  color: 'text-emerald-600', 
                  bgColor: 'bg-emerald-50',
                  borderColor: 'border-emerald-100'
                },
              ].map((goal) => {
                const goalPlan = calculateMacros(results.tdee + goal.offset, macros);
                return (
                  <Card key={goal.title} className={`${goal.borderColor} hover:shadow-md transition-shadow`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 rounded-lg ${goal.bgColor} ${goal.color}`}>
                        <goal.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{goal.title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{goal.desc}</p>
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <p className="text-3xl font-black text-slate-900">{results.incomplete ? '---' : goalPlan.calories}</p>
                      <p className="text-xs font-bold text-slate-400 uppercase">Daily Calories</p>
                    </div>

                    <div className="space-y-3">
                      {[
                        { label: 'P', value: goalPlan.protein, color: 'bg-rose-500' },
                        { label: 'C', value: goalPlan.carbs, color: 'bg-amber-500' },
                        { label: 'F', value: goalPlan.fats, color: 'bg-olive' },
                      ].map(m => (
                        <div key={m.label} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${m.color}`} />
                            <span className="font-medium text-slate-500">{m.label}</span>
                          </div>
                          <span className="font-bold text-slate-900">{results.incomplete ? '---' : `${m.value}g`}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Footer Info */}
            <div className="bg-slate-900 rounded-2xl p-8 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">Health Disclaimer</h3>
                <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
                  These calculations are based on standard formulas (Mifflin-St Jeor) and are intended for informational purposes only. 
                  Individual metabolism can vary. Consult with a healthcare professional or registered dietitian before starting any new diet or exercise program.
                </p>
              </div>
              <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-olive/10 rounded-full blur-3xl" />
              <div className="absolute -left-12 -top-12 w-64 h-64 bg-olive/10 rounded-full blur-3xl" />
            </div>

          </div>
        </motion.div>
      )}

      {view === 'history' && (
        <motion.div 
          key="history"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <HistoryView 
            history={history} 
            onDelete={deleteHistoryEntry} 
            onSelect={loadHistoryEntry} 
          />
        </motion.div>
      )}

      {view === 'resources' && (
        <motion.div 
          key="resources"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <ResourcesView />
        </motion.div>
      )}
    </AnimatePresence>
  </main>
    </div>
  );
}
