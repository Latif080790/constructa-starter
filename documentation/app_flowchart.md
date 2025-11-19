flowchart TD
    User[User]
    Authentication[Authentication]
    Dashboard[Dashboard]
    SecurityMonitoring[Security and Monitoring]
    ProjectManagement[Project Management]
    FinanceAccounting[Finance and Accounting]
    LogisticsMaterials[Logistics and Materials]
    DocumentManagement[Document Management and Processing]
    AIAssistant[AI Assistant and Predictive Analytics]
    AuditTrail[Audit Trail Logging]
    GanttChart[Gantt Chart Component]
    Ledger[General Ledger]
    Procurement[Procurement Workflow]
    FileStorage[File Storage Service]
    OCRProcessing[OCR and Data Extraction]
    GeminiAPI[Google Gemini API]
    Database[PostgreSQL Database]

    User --> Authentication
    Authentication --> Dashboard
    Dashboard --> SecurityMonitoring
    Dashboard --> ProjectManagement
    Dashboard --> FinanceAccounting
    Dashboard --> LogisticsMaterials
    Dashboard --> DocumentManagement
    Dashboard --> AIAssistant
    SecurityMonitoring --> AuditTrail
    ProjectManagement --> GanttChart
    FinanceAccounting --> Ledger
    LogisticsMaterials --> Procurement
    DocumentManagement --> FileStorage
    DocumentManagement --> OCRProcessing
    AIAssistant --> GeminiAPI
    SecurityMonitoring --> Database
    ProjectManagement --> Database
    FinanceAccounting --> Database
    LogisticsMaterials --> Database
    DocumentManagement --> Database
    AIAssistant --> Database