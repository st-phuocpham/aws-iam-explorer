import { useState } from 'react';
import { Github, ExternalLink } from 'lucide-react';
import ServiceSelector from './components/ServiceSelector';
import ActionsTable from './components/ActionsTable';
import ActionDetail from './components/ActionDetail';

function App() {
  const [selectedService, setSelectedService] = useState<{
    name: string;
    path: string;
  } | null>(null);

  const [selectedAction, setSelectedAction] = useState<{
    name: string;
    path: string;
  } | null>(null);

  const handleServiceSelect = (serviceName: string, servicePath: string) => {
    setSelectedService({ name: serviceName, path: servicePath });
    setSelectedAction(null); // Reset selected action when service changes
  };

  const handleActionSelect = (actionName: string, actionPath: string) => {
    setSelectedAction({ name: actionName, path: actionPath });
  };

  const handleActionDetailClose = () => {
    setSelectedAction(null);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src="/icon.png" alt="AWS IAM Explorer" className="h-12" />
              <div>
                <h1 className="text-2xl font-bold text-slate-100">
                  AWS IAM Action Explorer
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Explore AWS IAM actions and resources with ease
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-slate-400">
                  {selectedService ? (
                    <>
                      Service: <span className="text-blue-400 font-mono">{selectedService.name}</span>
                    </>
                  ) : (
                    'No service selected'
                  )}
                </div>
              </div>
              
              <a
                href="https://github.com/st-phuocpham/aws-iam-explorer"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center px-3 py-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors"
              >
                <Github className="w-4 h-4 mr-2" />
                GitHub
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Service Selection Sidebar */}
          <div className="lg:col-span-3">
            <div className="sticky top-8">
              <ServiceSelector
                onServiceSelect={handleServiceSelect}
                selectedService={selectedService?.name || null}
              />
              
              {/* Stats */}
              <div className="mt-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
                <h3 className="text-sm font-medium text-slate-300 mb-3">Statistics</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Selected Service:</span>
                    <span className="text-slate-100">
                      {selectedService?.name || 'None'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <h3 className="text-sm font-medium text-slate-300 mb-2">How to Use</h3>
                <ol className="text-sm text-slate-400 space-y-1 list-decimal list-inside">
                  <li>Select an AWS service from the dropdown above</li>
                  <li>Browse the actions table or use search</li>
                  <li>Click on an action name to view details</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Actions Table */}
          <div className="lg:col-span-9">
            <ActionsTable
              serviceName={selectedService?.name || null}
              servicePath={selectedService?.path || null}
              onActionSelect={handleActionSelect}
            />
          </div>
        </div>
      </main>

      {/* Action Detail Modal */}
      {selectedAction && (
        <ActionDetail
          actionName={selectedAction.name}
          actionPath={selectedAction.path}
          onClose={handleActionDetailClose}
        />
      )}

      {/* Footer */}
      <footer className="mt-16 bg-slate-800 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-slate-400">
            <p>
              AWS IAM Action Explorer
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
