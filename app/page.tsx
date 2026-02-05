'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'
import { FaCalculator, FaRobot, FaDatabase, FaCog, FaChartLine, FaDollarSign, FaLightbulb, FaNetworkWired } from 'react-icons/fa'

const AGENT_ID = '69848b3b38c06c33b0302df8'

// TypeScript interfaces based on actual agent response
interface AgentComponent {
  name: string
  type: string
  purpose: string
  model: string
  cost_credits: number
}

interface KnowledgeBase {
  name: string
  purpose: string
  cost_credits: number
}

interface Tool {
  name: string
  type: string
  estimated_monthly_executions: number
  cost_per_execution_credits: number
}

interface SessionsMemory {
  estimated_messages_per_month: number
  cost_credits: number
}

interface Architecture {
  pattern: string
  description: string
  diagram_description: string
}

interface Components {
  agents: AgentComponent[]
  knowledge_bases: KnowledgeBase[]
  tools: Tool[]
  sessions_memory: SessionsMemory
}

interface TokenEstimates {
  model_used: string
  avg_tokens_per_interaction: number
  input_tokens_percentage: number
  output_tokens_percentage: number
  monthly_queries: number
  monthly_input_tokens: number
  monthly_output_tokens: number
}

interface CostBreakdown {
  one_time_setup: {
    agent_creation: number
    knowledge_base_creation: number
    total_credits: number
  }
  monthly_recurring: {
    input_token_cost: number
    output_token_cost: number
    tool_executions: number
    session_memory: number
    total_credits: number
  }
  grand_total_first_month: number
  monthly_total_ongoing: number
}

interface CostInUSD {
  one_time_setup: number
  monthly_recurring: number
  first_month_total: number
}

interface CalculationResult {
  architecture: Architecture
  components: Components
  token_estimates: TokenEstimates
  cost_breakdown: CostBreakdown
  cost_in_usd: CostInUSD
  recommendations: string[]
}

export default function Home() {
  const [problemStatement, setProblemStatement] = useState('')
  const [expectedQueries, setExpectedQueries] = useState(1000)
  const [conversationLength, setConversationLength] = useState('medium')
  const [knowledgeBaseSize, setKnowledgeBaseSize] = useState('medium')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CalculationResult | null>(null)

  const handleCalculate = async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Build the message with all parameters
      const message = `${problemStatement}

Usage Parameters:
- Expected Queries per Month: ${expectedQueries}
- Average Conversation Length: ${conversationLength}
- Knowledge Base Size: ${knowledgeBaseSize}`

      const response = await callAIAgent(message, AGENT_ID)

      if (response.success && response.response?.status === 'success') {
        setResult(response.response.result)
      } else {
        setError(response.error || 'Failed to calculate estimate')
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] to-[#0f1419] text-white">
      {/* Header */}
      <header className="border-b border-gray-700/50 bg-[#1a1f36]/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <FaCalculator className="text-[#3b82f6] text-2xl" />
            <h1 className="text-2xl font-bold">Lyzr Credits Calculator</h1>
          </div>
          <p className="text-gray-400 text-sm mt-1">Estimate your AI agent architecture costs</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input Section (60%) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Problem Statement */}
            <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FaNetworkWired className="text-[#3b82f6]" />
                  Problem Statement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <textarea
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  placeholder="Describe your app idea... e.g., 'Customer support chatbot with company docs and email escalation'"
                  className="w-full h-40 px-4 py-3 bg-[#0f1419] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent resize-none"
                />
              </CardContent>
            </Card>

            {/* Usage Parameters */}
            <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FaCog className="text-[#3b82f6]" />
                  Usage Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Expected Queries */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Expected Queries per Month
                  </label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="number"
                      value={expectedQueries}
                      onChange={(e) => setExpectedQueries(Math.max(0, parseInt(e.target.value) || 0))}
                      className="bg-[#0f1419] border-gray-700 text-white w-32"
                      min="0"
                    />
                    <input
                      type="range"
                      value={expectedQueries}
                      onChange={(e) => setExpectedQueries(parseInt(e.target.value))}
                      min="0"
                      max="10000"
                      step="100"
                      className="flex-1 accent-[#3b82f6]"
                    />
                    <span className="text-sm text-gray-400 w-24 text-right">{expectedQueries.toLocaleString()}</span>
                  </div>
                </div>

                {/* Conversation Length */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Average Conversation Length
                  </label>
                  <select
                    value={conversationLength}
                    onChange={(e) => setConversationLength(e.target.value)}
                    className="w-full px-4 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent"
                  >
                    <option value="short">Short (1-3 messages)</option>
                    <option value="medium">Medium (4-8 messages)</option>
                    <option value="long">Long (9+ messages)</option>
                  </select>
                </div>

                {/* Knowledge Base Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Knowledge Base Size (Optional)
                  </label>
                  <select
                    value={knowledgeBaseSize}
                    onChange={(e) => setKnowledgeBaseSize(e.target.value)}
                    className="w-full px-4 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent"
                  >
                    <option value="none">None</option>
                    <option value="small">Small (Up to 100 docs)</option>
                    <option value="medium">Medium (100-1000 docs)</option>
                    <option value="large">Large (1000+ docs)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={loading || !problemStatement.trim()}
              className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" />
                  Calculating...
                </>
              ) : (
                <>
                  <FaCalculator className="mr-2" />
                  Calculate Estimate
                </>
              )}
            </Button>

            {/* Error Display */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 text-red-300">
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Right Panel - Results Section (40%) */}
          <div className="lg:col-span-2">
            {!result && !loading && (
              <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                <CardContent className="py-20 text-center">
                  <FaChartLine className="text-[#3b82f6] text-6xl mx-auto mb-4 opacity-50" />
                  <p className="text-gray-400">
                    Enter your requirements and click Calculate to see your estimate
                  </p>
                </CardContent>
              </Card>
            )}

            {loading && (
              <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                <CardContent className="py-20 text-center">
                  <Loader2 className="animate-spin text-[#3b82f6] text-6xl mx-auto mb-4" />
                  <p className="text-gray-400">Analyzing your requirements...</p>
                </CardContent>
              </Card>
            )}

            {result && (
              <div className="space-y-6">
                {/* Architecture */}
                <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FaNetworkWired className="text-[#3b82f6]" />
                      Recommended Architecture
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="bg-[#3b82f6]/10 border border-[#3b82f6]/30 rounded-lg p-3">
                      <p className="font-semibold text-[#3b82f6] uppercase text-sm">
                        {result.architecture.pattern.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <p className="text-gray-300 text-sm">{result.architecture.description}</p>
                    <p className="text-gray-400 text-xs italic">{result.architecture.diagram_description}</p>
                  </CardContent>
                </Card>

                {/* Component Breakdown */}
                <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FaRobot className="text-[#3b82f6]" />
                      Component Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Agents */}
                    <div>
                      <p className="text-sm font-semibold text-gray-300 mb-2">Agents ({result.components.agents.length})</p>
                      <div className="space-y-2">
                        {result.components.agents.map((agent, idx) => (
                          <div key={idx} className="bg-[#0f1419] rounded p-3 border border-gray-700/50">
                            <div className="flex justify-between items-start mb-1">
                              <p className="font-medium text-white text-sm">{agent.name}</p>
                              <span className="text-[#3b82f6] text-sm font-semibold">{agent.cost_credits} credits</span>
                            </div>
                            <p className="text-xs text-gray-400">{agent.purpose}</p>
                            <p className="text-xs text-gray-500 mt-1">Model: {agent.model}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Knowledge Bases */}
                    {result.components.knowledge_bases.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                          <FaDatabase className="text-[#3b82f6]" />
                          Knowledge Bases ({result.components.knowledge_bases.length})
                        </p>
                        <div className="space-y-2">
                          {result.components.knowledge_bases.map((kb, idx) => (
                            <div key={idx} className="bg-[#0f1419] rounded p-3 border border-gray-700/50">
                              <div className="flex justify-between items-start mb-1">
                                <p className="font-medium text-white text-sm">{kb.name}</p>
                                <span className="text-[#3b82f6] text-sm font-semibold">{kb.cost_credits} credits</span>
                              </div>
                              <p className="text-xs text-gray-400">{kb.purpose}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tools */}
                    {result.components.tools.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-300 mb-2">Tools ({result.components.tools.length})</p>
                        <div className="space-y-2">
                          {result.components.tools.map((tool, idx) => (
                            <div key={idx} className="bg-[#0f1419] rounded p-3 border border-gray-700/50">
                              <div className="flex justify-between items-start mb-1">
                                <p className="font-medium text-white text-sm">{tool.name}</p>
                                <span className="text-[#3b82f6] text-sm font-semibold">
                                  {tool.estimated_monthly_executions * tool.cost_per_execution_credits} credits/mo
                                </span>
                              </div>
                              <p className="text-xs text-gray-400">
                                {tool.estimated_monthly_executions} executions/mo × {tool.cost_per_execution_credits} credits
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sessions/Memory */}
                    <div>
                      <p className="text-sm font-semibold text-gray-300 mb-2">Sessions & Memory</p>
                      <div className="bg-[#0f1419] rounded p-3 border border-gray-700/50">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-medium text-white text-sm">Message Storage</p>
                          <span className="text-[#3b82f6] text-sm font-semibold">{result.components.sessions_memory.cost_credits} credits/mo</span>
                        </div>
                        <p className="text-xs text-gray-400">
                          {result.components.sessions_memory.estimated_messages_per_month.toLocaleString()} messages/month
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Token Estimates */}
                <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FaChartLine className="text-[#3b82f6]" />
                      Token Estimates
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Model:</span>
                      <span className="text-white font-medium">{result.token_estimates.model_used}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Avg Tokens/Interaction:</span>
                      <span className="text-white font-medium">{result.token_estimates.avg_tokens_per_interaction.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Monthly Queries:</span>
                      <span className="text-white font-medium">{result.token_estimates.monthly_queries.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-gray-700 my-2"></div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Input Tokens ({result.token_estimates.input_tokens_percentage}%):</span>
                      <span className="text-white font-medium">{result.token_estimates.monthly_input_tokens.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Output Tokens ({result.token_estimates.output_tokens_percentage}%):</span>
                      <span className="text-white font-medium">{result.token_estimates.monthly_output_tokens.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown */}
                <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FaDollarSign className="text-[#3b82f6]" />
                      Cost Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* One-time Setup */}
                    <div>
                      <p className="text-sm font-semibold text-gray-300 mb-2">One-Time Setup</p>
                      <div className="bg-[#0f1419] rounded p-3 border border-gray-700/50 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Agent Creation:</span>
                          <span className="text-white">{result.cost_breakdown.one_time_setup.agent_creation} credits</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Knowledge Base:</span>
                          <span className="text-white">{result.cost_breakdown.one_time_setup.knowledge_base_creation} credits</span>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div className="flex justify-between text-sm font-semibold">
                          <span className="text-white">Total:</span>
                          <span className="text-[#3b82f6]">{result.cost_breakdown.one_time_setup.total_credits} credits</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">USD:</span>
                          <span className="text-gray-400">${result.cost_in_usd.one_time_setup.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Monthly Recurring */}
                    <div>
                      <p className="text-sm font-semibold text-gray-300 mb-2">Monthly Recurring</p>
                      <div className="bg-[#0f1419] rounded p-3 border border-gray-700/50 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Input Tokens:</span>
                          <span className="text-white">{result.cost_breakdown.monthly_recurring.input_token_cost} credits</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Output Tokens:</span>
                          <span className="text-white">{result.cost_breakdown.monthly_recurring.output_token_cost} credits</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Tool Executions:</span>
                          <span className="text-white">{result.cost_breakdown.monthly_recurring.tool_executions} credits</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Session Memory:</span>
                          <span className="text-white">{result.cost_breakdown.monthly_recurring.session_memory} credits</span>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div className="flex justify-between text-sm font-semibold">
                          <span className="text-white">Total:</span>
                          <span className="text-[#3b82f6]">{result.cost_breakdown.monthly_recurring.total_credits} credits</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">USD:</span>
                          <span className="text-gray-400">${result.cost_in_usd.monthly_recurring.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Grand Total */}
                    <div className="bg-gradient-to-r from-[#3b82f6]/20 to-[#2563eb]/20 border border-[#3b82f6]/50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-semibold">First Month Total:</span>
                        <span className="text-2xl font-bold text-[#3b82f6]">{result.cost_breakdown.grand_total_first_month} credits</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">USD Equivalent:</span>
                        <span className="text-xl font-semibold text-white">${result.cost_in_usd.first_month_total.toFixed(2)}</span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#3b82f6]/30">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Ongoing Monthly:</span>
                          <span className="text-white font-medium">{result.cost_breakdown.monthly_total_ongoing} credits/mo</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                {result.recommendations.length > 0 && (
                  <Card className="bg-white/5 border-gray-700/50 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <FaLightbulb className="text-[#3b82f6]" />
                        Optimization Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {result.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex gap-2 text-sm text-gray-300">
                            <span className="text-[#3b82f6] font-bold">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
