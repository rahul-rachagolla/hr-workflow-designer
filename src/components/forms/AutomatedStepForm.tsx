import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { AutomatedStepNodeData } from '../../types/workflow';
import { getAutomations } from '../../api/mockApi';
import { useWorkflowStore } from '../../store/workflowStore';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  actionId: z.string().min(1, 'Action type is required'),
  params: z.record(z.string())
});

type FormValues = z.infer<typeof schema>;

export const AutomatedStepForm: React.FC<{ nodeId: string; data: AutomatedStepNodeData }> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);
  const automations = getAutomations();

  const defaultValues: FormValues = {
    title: data.title || '',
    actionId: data.actionId || '',
    params: data.params || {}
  };

  const { register, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur'
  });

  const selectedActionId = watch('actionId');
  const selectedAutomation = automations.find(a => a.id === selectedActionId);

  useEffect(() => {
    const subscription = watch((value) => {
      updateNodeData(nodeId, {
        title: value.title || '',
        actionId: value.actionId || '',
        params: (value.params as Record<string, string>) || {}
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, nodeId, updateNodeData]);

  useEffect(() => {
    if (selectedAutomation) {
      const currentParams = watch('params') || {};
      const newParams: Record<string, string> = {};
      selectedAutomation.params.forEach(p => {
        newParams[p] = currentParams[p] || '';
      });
      setValue('params', newParams);
    } else {
      setValue('params', {});
    }
  }, [selectedActionId]);

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label className="config-label">Step Title</label>
        <input
          {...register('title')}
          className="config-input"
          placeholder="e.g., Send Offer Email"
        />
        {errors.title && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.title.message}</p>}
      </div>

      <div>
        <label className="config-label">Integration Action</label>
        <select
          {...register('actionId')}
          className="config-input"
          style={{ appearance: 'none', cursor: 'pointer' }}
        >
          <option value="" disabled>Select an action…</option>
          {automations.map(act => (
            <option key={act.id} value={act.id}>{act.label}</option>
          ))}
        </select>
        {errors.actionId && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.actionId.message}</p>}
      </div>

      {selectedAutomation && selectedAutomation.params.length > 0 && (
        <div className="pt-3 space-y-3" style={{ borderTop: '1px solid #e2e8f0' }}>
          <label className="config-label">Action Parameters</label>
          <div
            className="space-y-2 p-3 rounded-xl"
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
          >
            {selectedAutomation.params.map(paramName => (
              <div key={paramName}>
                <label className="config-label capitalize" style={{ fontSize: 11 }}>
                  {paramName.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <input
                  {...register(`params.${paramName}`)}
                  className="config-input"
                  style={{ fontSize: 12, padding: '6px 10px' }}
                  placeholder={`Enter ${paramName}…`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
};
