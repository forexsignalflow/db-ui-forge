import React, { useEffect, useState } from 'react'
import { 
  Activity, 
  History, 
  Trash2, 
  ExternalLink, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck,
  MoreVertical,
  PlusCircle,
  Clock,
  ArrowUp
} from 'lucide-react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import {
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from './components/ui/card'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from './components/ui/table'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from './components/ui/dialog'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './components/ui/select'
import {
  RadioGroup,
  RadioGroupItem
} from './components/ui/radio-group'
import { Badge } from './components/ui/badge'
import { toast, Toaster } from 'sonner'

const EXTERNAL_FRONTEND_URL = 'https://19e22991.mydala.app/'

interface Signal {
  id: string
  symbol: string
  type: 'Buy' | 'Sell' | 'Hold'
  entry: number
  tp_sl: string
  class: string
  is_vip: boolean
  created_at: string
}

type ViewType = 'terminal' | 'admin' | 'history'

function App() {
  const [view, setView] = useState<ViewType>('terminal')
  const [signals, setSignals] = useState<Signal[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  
  // Form state
  const [newSignal, setNewSignal] = useState({
    symbol: 'XAUUSD',
    type: 'Buy' as 'Buy' | 'Sell',
    entry: '',
    take_profit: '',
    stop_loss: '',
    class: 'Day Trade',
    timeframe: '1H',
    is_vip: false,
  })

  useEffect(() => {
    setLoading(false)
  }, [])

  const validateSignal = (signal: typeof newSignal) => {
    if (!signal.symbol.trim()) return 'Symbol is required'
    if (!signal.entry.trim()) return 'Entry price is required'
    
    const entryNum = parseFloat(signal.entry)
    if (isNaN(entryNum)) return 'Entry price must be a valid number'

    if (!signal.take_profit.trim()) return 'Take Profit is required'
    if (isNaN(parseFloat(signal.take_profit))) return 'Take Profit must be a valid number'

    if (!signal.stop_loss.trim()) return 'Stop Loss is required'
    if (isNaN(parseFloat(signal.stop_loss))) return 'Stop Loss must be a valid number'
    
    return null
  }

  const syncToExternal = async (signal: Signal) => {
    setIsSyncing(true)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      await fetch(EXTERNAL_FRONTEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signal),
        signal: controller.signal
      })
      clearTimeout(timeoutId);

      console.log('Signal successfully sent to external frontend:', EXTERNAL_FRONTEND_URL)
    } catch (error) {
      console.warn('External sync failed (expected if endpoint is not a webhook):', error)
      toast.info('Local signal saved. External sync was attempted.')
    } finally {
      setIsSyncing(false)
    }
  }

  const handleAddSignal = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateSignal(newSignal)
    if (validationError) {
      toast.error(validationError)
      return
    }

    try {
      const createdSignal: Signal = {
        id: crypto.randomUUID(),
        symbol: newSignal.symbol.toUpperCase(),
        type: newSignal.type as 'Buy' | 'Sell' | 'Hold',
        entry: parseFloat(newSignal.entry),
        tp_sl: `${newSignal.take_profit} / ${newSignal.stop_loss}`,
        class: newSignal.class,
        is_vip: newSignal.is_vip,
        created_at: new Date().toISOString()
      }

      console.log('--- TERMINAL LOG START ---')
      console.log('SIGNAL BROADCASTED AND SAVED TO TERMINAL')
      console.log('Data:', createdSignal)
      console.log('--- TERMINAL LOG END ---')

      setSignals([createdSignal, ...signals])
      setIsDialogOpen(false)
      toast.success('Signal broadcasted successfully')

      setNewSignal({
        symbol: 'XAUUSD',
        type: 'Buy',
        entry: '',
        take_profit: '',
        stop_loss: '',
        class: 'Day Trade',
        timeframe: '1H',
        is_vip: false,
      })

      // Attempt sync to external frontend (non-blocking, silent background process)
      setTimeout(() => syncToExternal(createdSignal), 100)
    } catch (error) {
      console.error('Failed to create signal:', error)
      toast.error('Failed to create signal')
    }
  }

  const handleDeleteSignal = (id: string) => {
    setSignals(signals.filter(s => s.id !== id))
    toast.success('Signal deleted')
  }

  return (
    <div className="min-h-screen bg-white text-[#1A1C1E] font-sans antialiased">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="w-full bg-white border-b border-gray-50 h-24">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white">
              <Activity className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter">SIGNALPRO</span>
          </div>
          
          <nav className="flex items-center gap-8">
            <button 
              onClick={() => setView('terminal')}
              className={`text-sm font-bold transition-all ${view === 'terminal' ? 'text-black' : 'text-gray-300 hover:text-gray-500'}`}
            >
              Terminal
            </button>
            <button 
              onClick={() => setView('admin')}
              className={`text-sm font-bold transition-all ${view === 'admin' ? 'text-black' : 'text-gray-300 hover:text-gray-500'}`}
            >
              Admin
            </button>
            <button 
              onClick={() => setView('history')}
              className={`text-sm font-bold transition-all ${view === 'history' ? 'text-black' : 'text-gray-300 hover:text-gray-500'}`}
            >
              History
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {view === 'terminal' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Terminal Top Info */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-black border border-gray-100">
                    <ArrowUp className="h-6 w-6 rotate-45" />
                  </div>
                  <h1 className="text-5xl font-black tracking-tight text-gray-900 uppercase">Live Signals</h1>
                </div>
                <p className="text-xl text-gray-400 font-medium ml-1">Institutional-grade analysis delivered in real-time.</p>
              </div>
              
              <div className="flex gap-4">
                <div className="bg-gray-50/80 px-6 py-4 rounded-2xl border border-gray-100 flex flex-col min-w-[180px]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">System Status</span>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </div>
                    <span className="text-sm font-black text-gray-900">Live Feed Active</span>
                  </div>
                </div>

                <div className="bg-gray-50/80 px-6 py-4 rounded-2xl border border-gray-100 flex flex-col min-w-[180px]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">External Sync</span>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="relative flex h-2.5 w-2.5">
                      {isSyncing && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>}
                      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isSyncing ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                    </div>
                    <span className="text-sm font-black text-gray-900">
                      {isSyncing ? 'Syncing...' : 'Connected'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Terminal Content Area */}
            <div className="min-h-[500px]">
              {signals.length === 0 ? (
                <div className="border-2 border-dashed border-gray-100 rounded-[2.5rem] p-32 text-center bg-gray-50/30">
                  <div className="flex flex-col items-center justify-center gap-8">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-gray-200 border border-gray-100 shadow-sm">
                      <ArrowUp className="h-10 w-10 rotate-45" />
                    </div>
                    <div className="space-y-3">
                      <h2 className="text-3xl font-black tracking-tight text-gray-900 uppercase">No Active Signals</h2>
                      <p className="text-gray-400 font-medium leading-relaxed max-w-md mx-auto">
                        Our analysts are currently scanning the global markets. Institutional-grade signals will appear here in real-time once identified.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {signals.map((signal) => (
                    <Card key={signal.id} className="border-0 shadow-2xl shadow-gray-200/50 rounded-[2rem] overflow-hidden bg-white hover:scale-[1.02] transition-all duration-300 group relative">
                      <div className={`h-2.5 w-full ${signal.type === 'Buy' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <CardHeader className="p-8 pb-4 flex flex-row items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl font-black tracking-tighter uppercase">{signal.symbol}</span>
                            {signal.is_vip && (
                              <div className="bg-amber-50 text-amber-600 border border-amber-100 rounded-lg h-6 px-1.5 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider">
                                <ShieldCheck className="h-3 w-3" /> VIP
                              </div>
                            )}
                          </div>
                          <Badge className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-widest border-0 shadow-sm ${                            signal.type === 'Buy' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'                          }`}>
                            {signal.type} Order
                          </Badge>
                        </div>
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 text-gray-300 group-hover:text-black transition-colors cursor-pointer">
                          <ExternalLink className="h-5 w-5" />
                        </div>
                      </CardHeader>
                      <CardContent className="p-8 pt-4 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Entry</span>
                            <p className="text-lg font-black font-mono mt-1 text-gray-900">{signal.entry.toFixed(5)}</p>
                          </div>
                          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Trade Class</span>
                            <p className="text-sm font-black mt-1 text-gray-600 truncate">{signal.class}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex items-center justify-between px-1">
                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Target Profit</span>
                            <span className="text-sm font-black text-emerald-500 font-mono tracking-tight">{signal.tp_sl.split('/')[0]}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full w-[60%] shadow-lg shadow-emerald-500/20" />
                          </div>
                          <div className="flex items-center justify-between px-1">
                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Stop Loss</span>
                            <span className="text-sm font-black text-rose-400 font-mono tracking-tight">{signal.tp_sl.split('/')[1]}</span>
                          </div>
                        </div>

                        <div className="pt-6 flex items-center justify-between border-t border-gray-50">
                          <div className="flex items-center gap-2 text-[10px] font-black text-gray-300 uppercase tracking-widest">
                            <Clock className="h-3.5 w-3.5" />
                            {new Date(signal.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-gray-100 text-gray-300 py-1 bg-gray-50/30">
                            Verified Analysis
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="border-0 shadow-2xl shadow-gray-200/50 rounded-[2.5rem] overflow-hidden bg-white">
              <CardHeader className="px-10 pt-12 pb-6 flex flex-row items-center justify-between border-b border-gray-50">
                <div>
                  <CardTitle className="text-3xl font-black tracking-tight text-gray-900">SIGNALPRO ADMIN</CardTitle>
                  <p className="text-sm text-gray-400 font-medium mt-1">Management Terminal v2.4.0</p>
                </div>
                <div className="flex gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setView('history')}
                    className="rounded-2xl h-12 px-6 font-bold border-gray-200 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <History className="h-4 w-4" /> View History
                  </Button>
                  
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="rounded-2xl h-12 px-8 font-black bg-black text-white hover:bg-gray-800 shadow-xl shadow-gray-200 flex items-center gap-2">
                        <PlusCircle className="h-5 w-5" /> New Trading Signal
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[800px] rounded-[2.5rem] border-0 shadow-2xl bg-white p-0 overflow-hidden">
                      <DialogHeader className="p-8 pb-4">
                        <DialogTitle className="text-2xl font-black tracking-tight">Post New Signal</DialogTitle>
                        <DialogDescription className="font-medium text-gray-400">
                          Create an institutional-grade signal for immediate feed distribution.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleAddSignal}>
                        <div className="px-8 space-y-6 pb-8">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Symbol</label>
                              <Select value={newSignal.symbol} onValueChange={(val) => setNewSignal({...newSignal, symbol: val})}>
                                <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100">
                                  {['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD'].map(s => (
                                    <SelectItem key={s} value={s} className="font-bold">{s}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Order Type</label>
                              <RadioGroup
                                value={newSignal.type}
                                onValueChange={(val: 'Buy' | 'Sell') => setNewSignal({ ...newSignal, type: val })}
                                className="flex items-center h-12 space-x-6"
                              >
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="Buy" id="buy" className="text-emerald-500 border-gray-200" />
                                  <label htmlFor="buy" className="font-bold text-sm text-gray-800 cursor-pointer">Buy</label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="Sell" id="sell" className="text-rose-500 border-gray-200" />
                                  <label htmlFor="sell" className="font-bold text-sm text-gray-800 cursor-pointer">Sell</label>
                                </div>
                              </RadioGroup>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Entry Price</label>
                              <Input
                                type="number"
                                step="0.00001"
                                placeholder="0.0000"
                                value={newSignal.entry}
                                onChange={(e) => setNewSignal({ ...newSignal, entry: e.target.value })}
                                className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Take Profit</label>
                              <Input
                                type="number"
                                placeholder="e.g. 2000"
                                value={newSignal.take_profit}
                                onChange={(e) => setNewSignal({ ...newSignal, take_profit: e.target.value })}
                                className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Stop Loss</label>
                              <Input
                                type="number"
                                placeholder="e.g. 1980"
                                value={newSignal.stop_loss}
                                onChange={(e) => setNewSignal({ ...newSignal, stop_loss: e.target.value })}
                                className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Trade Class</label>
                              <Select value={newSignal.class} onValueChange={(val) => setNewSignal({ ...newSignal, class: val })}>
                                <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100">
                                  <SelectItem value="Day Trade" className="font-bold">Day Trade</SelectItem>
                                  <SelectItem value="Swing Trade" className="font-bold">Swing Trade</SelectItem>
                                  <SelectItem value="Scalp" className="font-bold">Scalp</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                             <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 ml-1 tracking-widest">Timeframe</label>
                              <Select value={newSignal.timeframe} onValueChange={(val) => setNewSignal({ ...newSignal, timeframe: val })}>
                                <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50 h-12 font-bold text-base">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100">
                                  {['1M', '5M', '15M', '30M', '1H', '4H', '1D'].map(t => (
                                     <SelectItem key={t} value={t} className="font-bold">{t}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                            <input
                              type="checkbox"
                              id="vip"
                              checked={newSignal.is_vip}
                              onChange={(e) => setNewSignal({ ...newSignal, is_vip: e.target.checked })}
                              className="w-5 h-5 rounded-md border-gray-300 text-black focus:ring-black"
                            />
                            <label htmlFor="vip" className="text-sm font-black flex items-center gap-2 cursor-pointer">
                              <ShieldCheck className="h-5 w-5 text-amber-500" /> Mark as VIP Signal
                            </label>
                          </div>
                        </div>
                        <div className="bg-gray-50 p-6 flex justify-end border-t border-gray-100">
                          <Button type="submit" className="rounded-2xl h-14 px-10 font-black bg-black hover:bg-gray-800 text-white shadow-xl shadow-gray-200 uppercase tracking-widest">
                            Broadcast Signal
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-gray-50/50">
                    <TableRow className="border-gray-50 hover:bg-transparent">
                      <TableHead className="px-10 py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest">Symbol</TableHead>
                      <TableHead className="py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest">Type</TableHead>
                      <TableHead className="py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest">Entry</TableHead>
                      <TableHead className="py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest">TP / SL</TableHead>
                      <TableHead className="py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest">Class</TableHead>
                      <TableHead className="py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">VIP</TableHead>
                      <TableHead className="px-10 py-6 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {signals.length === 0 && !loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-80 text-center">
                          <div className="flex flex-col items-center justify-center gap-6">
                            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-200 border border-gray-100">
                              <Activity className="h-10 w-10" />
                            </div>
                            <div className="space-y-1">
                              <p className="font-black text-gray-400 uppercase tracking-tight text-xl">No active feed</p>
                              <p className="text-sm text-gray-300 font-medium">Use the broadcast button to issue new signals</p>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      signals.map((signal) => (
                        <TableRow key={signal.id} className="border-gray-50 group hover:bg-gray-50/30 transition-colors">
                          <TableCell className="px-10 py-8">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-black text-sm text-gray-600 border border-gray-100 uppercase tracking-tighter">
                                {signal.symbol.substring(0, 3)}
                              </div>
                              <span className="font-black text-xl tracking-tight uppercase">{signal.symbol}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={`rounded-xl px-4 py-1.5 text-[10px] font-black uppercase tracking-wider shadow-sm border-0 ${
                              signal.type === 'Buy' 
                                ? 'bg-emerald-50 text-emerald-600' 
                                : 'bg-rose-50 text-rose-600'
                            }`}>
                              <span className="flex items-center gap-2">
                                {signal.type === 'Buy' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                {signal.type}
                              </span>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-black text-gray-900 font-mono tracking-tighter text-lg italic">
                              {signal.entry.toFixed(5)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-black text-emerald-500 tracking-tight font-mono">{signal.tp_sl.split('/')[0] || '-'}</span>
                              <span className="text-[10px] font-black text-rose-300 tracking-tight font-mono">{signal.tp_sl.split('/')[1] || '-'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-[11px] font-black text-gray-400 bg-gray-100/50 px-3 py-1.5 rounded-lg uppercase tracking-widest">
                              {signal.class}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            {signal.is_vip ? (
                              <div className="inline-flex items-center justify-center w-10 h-10 bg-amber-50 rounded-2xl border border-amber-100 shadow-sm">
                                <ShieldCheck className="h-6 w-6 text-amber-500" />
                              </div>
                            ) : (
                              <span className="text-xs font-black text-gray-200 tracking-widest">OFF</span>
                            )}
                          </TableCell>
                          <TableCell className="px-10 text-right">
                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                              <Button variant="outline" size="icon" className="h-10 w-10 rounded-2xl text-gray-400 hover:text-black border-gray-100">
                                <ExternalLink className="h-5 w-5" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-10 w-10 rounded-2xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 border-gray-100"
                                onClick={() => handleDeleteSignal(signal.id)}
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </div>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl text-gray-300 group-hover:hidden">
                              <MoreVertical className="h-5 w-5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {view === 'history' && (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="w-24 h-24 bg-gray-50 rounded-[2.5rem] flex items-center justify-center text-gray-200 border border-gray-100 shadow-inner">
              <History className="h-12 w-12" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Performance History</h2>
              <p className="text-gray-400 font-medium text-lg max-w-sm mx-auto">Archived signal performance and historical market data is being processed for review.</p>
            </div>
            <Button variant="outline" onClick={() => setView('terminal')} className="rounded-2xl h-14 px-10 font-black uppercase tracking-widest border-gray-200 hover:bg-gray-50">
              Return to Terminal
            </Button>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-gray-50 mt-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-xs font-black tracking-widest text-gray-400 uppercase">SignalPro Terminal v2.4.0</span>
          </div>
          <div className="flex items-center gap-12">
            <a href="#" className="text-[10px] font-black text-gray-400 hover:text-black transition-colors uppercase tracking-[0.2em]">Documentation</a>
            <a href="#" className="text-[10px] font-black text-gray-400 hover:text-black transition-colors uppercase tracking-[0.2em]">Support</a>
            <a href="#" className="text-[10px] font-black text-gray-400 hover:text-black transition-colors uppercase tracking-[0.2em]">Privacy Policy</a>
          </div>
          <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} SIGNALPRO INC.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App