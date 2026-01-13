import React, { useState, useEffect, useRef, useMemo, memo } from 'react';
import { X, FileText, Info, AlertCircle, Copy, Check } from 'lucide-react';
import type { ActionDetail as ActionDetailType } from '../types';
import { fetchActionDetail } from '../utils/api';

interface ActionDetailProps {
  actionName: string | null;
  actionPath: string | null;
  onClose: () => void;
}

const ActionDetail: React.FC<ActionDetailProps> = ({ 
  actionName, 
  actionPath, 
  onClose 
}) => {
  const [detail, setDetail] = useState<ActionDetailType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentRequestRef = useRef<string | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [copiedArn, setCopiedArn] = useState<string | null>(null);

  useEffect(() => {
    const loadActionDetail = async () => {
      if (!actionPath) {
        setDetail(null);
        return;
      }

      // Prevent duplicate requests for the same action
      if (currentRequestRef.current === actionPath || loading) {
        return;
      }

      currentRequestRef.current = actionPath;

      try {
        setLoading(true);
        setError(null);
        const detailData = await fetchActionDetail(actionPath);
        
        // Only update state if this is still the current request
        if (currentRequestRef.current === actionPath) {
          setDetail(detailData);
          // Reset variables when new action is loaded
          setVariables({});
          setCopiedArn(null);
        }
      } catch (err) {
        // Only update error state if this is still the current request
        if (currentRequestRef.current === actionPath) {
          setError(`Failed to load details for action: ${actionName}`);
          console.error(err);
          setDetail(null);
        }
      } finally {
        // Only update loading state if this is still the current request
        if (currentRequestRef.current === actionPath) {
          setLoading(false);
        }
      }
    };

    loadActionDetail();
  }, [actionPath]); // Removed actionName from dependencies since it's not used in the effect logic

  // Extract unique variables from resource ARNs
  const uniqueVariables = useMemo(() => {
    if (!detail?.resource_arns || !Array.isArray(detail.resource_arns)) {
      return [];
    }

    const varsSet = new Set<string>();
    detail.resource_arns.forEach((arn: string) => {
      const matches = arn.match(/\$\{([^}]+)\}/g);
      if (matches) {
        matches.forEach(match => {
          const varName = match.slice(2, -1); // Remove ${ and }
          varsSet.add(varName);
        });
      }
    });

    return Array.from(varsSet).sort();
  }, [detail]);

  // Replace variables in ARN string
  const replaceVariables = (arn: string): string => {
    let result = arn;
    uniqueVariables.forEach(varName => {
      const value = variables[varName] || `\${${varName}}`;
      result = result.replace(new RegExp(`\\$\\{${varName}\\}`, 'g'), value);
    });
    return result;
  };

  // Handle copy to clipboard
  const handleCopyArn = async (arn: string) => {
    try {
      await navigator.clipboard.writeText(arn);
      setCopiedArn(arn);
      setTimeout(() => setCopiedArn(null), 2000);
    } catch (err) {
      console.error('Failed to copy ARN:', err);
    }
  };

  // Handle variable input change
  const handleVariableChange = (varName: string, value: string) => {
    setVariables(prev => ({
      ...prev,
      [varName]: value
    }));
  };

  if (!actionName) return null;

  const renderDetailSection = (title: string, content: any, icon?: React.ReactNode) => {
    if (!content) return null;

    return (
      <div className="mb-6">
        <div className="flex items-center mb-3">
          {icon && <span className="mr-2">{icon}</span>}
          <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
        </div>
        <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
          {typeof content === 'string' ? (
            <p className="text-slate-300">{content}</p>
          ) : typeof content === 'object' && content !== null ? (
            <pre className="text-sm text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(content, null, 2)}
            </pre>
          ) : (
            <p className="text-slate-300">{String(content)}</p>
          )}
        </div>
      </div>
    );
  };

  const renderKeyValuePairs = (obj: Record<string, any>) => {
    return Object.entries(obj).map(([key, value]) => {
      // Skip resource_arns as we'll render them specially
      if (key === 'resource_arns') return null;

      return (
        <div key={key} className="mb-4">
          <dt className="text-sm font-medium text-slate-400 capitalize mb-1">
            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
          </dt>
          <dd className="text-slate-300">
            {typeof value === 'object' && value !== null ? (
              <pre className="text-sm bg-slate-900 p-3 rounded border border-slate-700 overflow-x-auto">
                {JSON.stringify(value, null, 2)}
              </pre>
            ) : (
              <span className={`${
                typeof value === 'boolean' 
                  ? value ? 'text-green-400' : 'text-red-400'
                  : typeof value === 'string' && value.startsWith('arn:')
                    ? 'text-blue-400 font-mono text-sm break-all'
                    : ''
              }`}>
                {String(value)}
              </span>
            )}
          </dd>
        </div>
      );
    });
  };

  const renderResourceArns = () => {
    if (!detail?.resource_arns || !Array.isArray(detail.resource_arns)) {
      return null;
    }

    return (
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-blue-400" />
          Resource ARNs
        </h3>

        {/* Variable Inputs */}
        {uniqueVariables.length > 0 && (
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 mb-4">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Variables</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {uniqueVariables.map(varName => (
                <div key={varName}>
                  <label className="block text-xs text-slate-400 mb-1 font-mono">
                    ${'{' + varName + '}'}
                  </label>
                  <input
                    type="text"
                    value={variables[varName] || ''}
                    onChange={(e) => handleVariableChange(varName, e.target.value)}
                    placeholder={`Enter ${varName}`}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ARN List */}
        <div className="space-y-3">
          {detail.resource_arns.map((arn: string, index: number) => {
            const processedArn = replaceVariables(arn);
            const isCopied = copiedArn === processedArn;

            return (
              <div key={index} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                <div className="flex items-start gap-2">
                  <div className="flex-1 font-mono text-sm text-blue-400 break-all">
                    {processedArn}
                  </div>
                  <button
                    onClick={() => handleCopyArn(processedArn)}
                    className="flex-shrink-0 p-2 hover:bg-slate-700 rounded transition-colors"
                    title="Copy ARN"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-6">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative bg-slate-800 rounded-lg border border-slate-700 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900/50">
            <div className="flex items-center space-x-3">
              <FileText className="w-6 h-6 text-blue-400" />
              <div>
                <h2 className="text-xl font-semibold text-slate-100">Action Details</h2>
                <p className="text-sm text-blue-400 font-mono mt-1">{actionName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {loading ? (
              <div className="space-y-4">
                <div className="animate-pulse">
                  <div className="h-6 bg-slate-700 rounded w-1/4 mb-4"></div>
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-4 bg-slate-700 rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
            ) : error ? (
              <div className="flex items-center p-4 bg-red-900/20 border border-red-700 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" />
                <p className="text-red-400">{error}</p>
              </div>
            ) : detail ? (
              <div>
                {/* Basic Information */}
                {detail.description && renderDetailSection(
                  'Description', 
                  detail.description, 
                  <Info className="w-5 h-5 text-blue-400" />
                )}

                {/* Resource ARNs with variable inputs */}
                {renderResourceArns()}
                
                {/* Action Details as Key-Value pairs */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-blue-400" />
                    Action Information
                  </h3>
                  <dl className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                    {renderKeyValuePairs(detail)}
                  </dl>
                </div>

                {/* Raw JSON (collapsible) */}
                <details className="mt-6">
                  <summary className="cursor-pointer text-slate-300 hover:text-slate-100 transition-colors mb-3 font-medium">
                    Raw JSON Data
                  </summary>
                  <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                    <pre className="text-sm text-slate-300 overflow-x-auto">
                      {JSON.stringify(detail, null, 2)}
                    </pre>
                  </div>
                </details>
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No details available for this action.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(ActionDetail);