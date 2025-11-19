"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  Send,
  Bot,
  User,
  Sparkles,
  FileText,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  model?: string;
  tokensUsed?: number;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  context?: string;
}

interface AIInsight {
  id: string;
  type: "recommendation" | "anomaly" | "trend" | "alert";
  title: string;
  description: string;
  confidence: number;
  data: any;
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { hasPermission } = useRBAC();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockConversations: Conversation[] = [
      {
        id: "1",
        title: "Project Risk Analysis",
        createdAt: new Date("2024-01-20T10:00:00Z"),
        updatedAt: new Date("2024-01-20T10:30:00Z"),
        messageCount: 8,
        context: "project-management",
      },
      {
        id: "2",
        title: "Budget Optimization Strategies",
        createdAt: new Date("2024-01-19T14:00:00Z"),
        updatedAt: new Date("2024-01-19T15:15:00Z"),
        messageCount: 12,
        context: "finance",
      },
      {
        id: "3",
        title: "Material Procurement Advice",
        createdAt: new Date("2024-01-18T09:00:00Z"),
        updatedAt: new Date("2024-01-18T09:45:00Z"),
        messageCount: 6,
        context: "logistics",
      },
    ];

    const mockInsights: AIInsight[] = [
      {
        id: "1",
        type: "recommendation",
        title: "Optimize Material Ordering",
        description: "Based on current inventory levels and project schedules, consider ordering concrete materials 2 weeks earlier to avoid potential delays.",
        confidence: 0.85,
        data: { material: "Concrete", saving: "$15,000", timeline: "2 weeks" },
        timestamp: new Date("2024-01-20T08:00:00Z"),
      },
      {
        id: "2",
        type: "anomaly",
        title: "Unusual Cost Increase",
        description: "Steel material costs have increased by 15% in the last week, significantly above normal market fluctuations.",
        confidence: 0.92,
        data: { material: "Steel", increase: "15%", affected: "2 projects" },
        timestamp: new Date("2024-01-19T16:00:00Z"),
      },
      {
        id: "3",
        type: "trend",
        title: "Productivity Improvement",
        description: "Team productivity has increased by 12% over the last month across all active projects.",
        confidence: 0.78,
        data: { improvement: "12%", projects: "3", timeframe: "1 month" },
        timestamp: new Date("2024-01-18T12:00:00Z"),
      },
    ];

    setConversations(mockConversations);
    setInsights(mockInsights);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I understand your question about "${inputMessage}". Based on your construction project data, here's what I found:\n\n1. **Analysis**: I've analyzed your current project portfolio and identified key trends in material costs and labor efficiency.\n\n2. **Recommendations**: Consider reviewing your procurement strategy for the Highway Bridge project as steel prices are trending upward.\n\n3. **Action Items**: I've prepared a detailed report that you can access from the dashboard.\n\nWould you like me to elaborate on any of these points or help you with something else?`,
        timestamp: new Date(),
        model: "gemini-pro",
        tokensUsed: 245,
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);

      // Update conversation
      if (currentConversation) {
        setCurrentConversation(prev => prev ? {
          ...prev,
          updatedAt: new Date(),
          messageCount: prev.messageCount + 2,
        } : null);
      }
    }, 1500);
  };

  const startNewConversation = () => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: "New Conversation",
      createdAt: new Date(),
      updatedAt: new Date(),
      messageCount: 0,
    };

    setCurrentConversation(newConversation);
    setConversations(prev => [newConversation, ...prev]);
    setMessages([]);
  };

  const loadConversation = (conversation: Conversation) => {
    setCurrentConversation(conversation);
    // Load messages for this conversation (mock data)
    setMessages([
      {
        id: "1",
        role: "user",
        content: "Hello, I need help with project risk analysis.",
        timestamp: conversation.createdAt,
      },
      {
        id: "2",
        role: "assistant",
        content: "I'd be happy to help you with project risk analysis! I can analyze your current projects, identify potential risks, and provide mitigation strategies. Would you like me to focus on specific projects or provide a portfolio-wide analysis?",
        timestamp: new Date(conversation.createdAt.getTime() + 60000),
      },
    ]);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "recommendation":
        return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case "anomaly":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "trend":
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      default:
        return <Bot className="h-4 w-4 text-gray-500" />;
    }
  };

  const getInsightBadgeVariant = (type: string) => {
    switch (type) {
      case "recommendation":
        return "secondary";
      case "anomaly":
        return "destructive";
      case "trend":
        return "default";
      default:
        return "outline";
    }
  };

  if (!hasPermission("documents", "read")) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">You don't have permission to access the AI assistant.</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Sidebar - Conversations */}
        <div className="col-span-3 space-y-4">
          <Card className="h-[calc(100vh-12rem)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversations</CardTitle>
                <Button size="sm" onClick={startNewConversation}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  New
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-18rem)]">
                <div className="p-4 space-y-2">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
                        currentConversation?.id === conversation.id
                          ? "bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800"
                          : "border border-gray-200 dark:border-gray-700"
                      }`}
                      onClick={() => loadConversation(conversation)}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm truncate">
                          {conversation.title}
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {conversation.messageCount}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(conversation.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="col-span-6">
          <Card className="h-[calc(100vh-12rem)] flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center">
                <Bot className="mr-2 h-5 w-5" />
                AI Assistant
              </CardTitle>
              <CardDescription>
                Ask questions about your projects, finances, and get intelligent recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0 flex flex-col">
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-8">
                      <Bot className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium">Welcome to AI Assistant</h3>
                      <p className="text-muted-foreground">
                        I can help you with project analysis, financial insights, and construction management advice.
                      </p>
                      <div className="mt-6 space-y-2">
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          onClick={() => setInputMessage("Analyze project risks and provide mitigation strategies")}
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          Analyze project risks
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          onClick={() => setInputMessage("Provide recommendations for cost optimization")}
                        >
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Cost optimization
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          onClick={() => setInputMessage("Review material procurement efficiency")}
                        >
                          <Sparkles className="mr-2 h-4 w-4" />
                          Procurement insights
                        </Button>
                      </div>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            message.role === "user"
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                          }`}
                        >
                          <div className="flex items-start space-x-2">
                            {message.role === "assistant" && (
                              <Bot className="h-4 w-4 mt-1 text-blue-600" />
                            )}
                            {message.role === "user" && (
                              <User className="h-4 w-4 mt-1" />
                            )}
                            <div className="flex-1">
                              <p className="whitespace-pre-wrap text-sm">
                                {message.content}
                              </p>
                              {message.tokensUsed && (
                                <p className="text-xs mt-1 opacity-70">
                                  {message.tokensUsed} tokens • {message.model}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                        <div className="flex items-center space-x-2">
                          <Bot className="h-4 w-4 text-blue-600" />
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              <div className="p-4 border-t">
                <div className="flex space-x-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask me anything about your construction projects..."
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} disabled={isLoading || !inputMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar - AI Insights */}
        <div className="col-span-3 space-y-4">
          <Card className="h-[calc(100vh-12rem)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Sparkles className="mr-2 h-5 w-5" />
                AI Insights
              </CardTitle>
              <CardDescription>
                Intelligent analysis and recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-18rem)]">
                <div className="p-4 space-y-4">
                  {insights.map((insight) => (
                    <div key={insight.id} className="border rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        {getInsightIcon(insight.type)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">{insight.title}</h4>
                            <Badge variant={getInsightBadgeVariant(insight.type)}>
                              {insight.confidence * 100}%
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {insight.description}
                          </p>
                          <div className="flex items-center justify-between mt-3">
                            <span className="text-xs text-muted-foreground">
                              {new Date(insight.timestamp).toLocaleDateString()}
                            </span>
                            <div className="flex space-x-1">
                              <Button variant="ghost" size="sm">
                                <ThumbsUp className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh Insights
                  </Button>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}