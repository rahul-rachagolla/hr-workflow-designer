import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { ApprovalNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  approverRole: z.enum(['Manager', 'HRBP', 'Director']),
  autoApproveThreshold: z.number().min(0, 'Must be 0 or positive').optional()
});

type FormValues = z.infer<typeof schema>;

export const ApprovalNodeForm: React.FC<{ nodeId: string; data: ApprovalNodeData }> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);

  const defaultValues: FormValues = {
    title: data.title || '',
    approverRole: data.approverRole || 'Manager',
    autoApproveThreshold: data.autoApproveThreshold || 0
  };

  const { register, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    const subscription = watch((value) => {
      updateNodeData(nodeId, {
        title: value.title || '',
        approverRole: (value.approverRole as 'Manager' | 'HRBP' | 'Director') || 'Manager',
        autoApproveThreshold: Number(value.autoApproveThreshold) || 0
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, nodeId, updateNodeData]);

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label className="config-label">Approval Step Title</label>
        <input
          {...register('title')}
          className="config-input"
          placeholder="e.g., Manager Review"
        />
        {errors.title && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.title.message}</p>}
      </div>

      <div>
        <label className="config-label">Approver Role</label>
        <select
          {...register('approverRole')}
          className="config-input"
          style={{ appearance: 'none', cursor: 'pointer' }}
        >
          <option value="Manager">Manager</option>
          <option value="HRBP">HR Business Partner</option>
          <option value="Director">Director Level</option>
        </select>
        {errors.approverRole && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.approverRole.message}</p>}
      </div>

      <div>
        <label className="config-label">Auto-Approve Risk Threshold</label>
        <div className="flex items-center space-x-2">
          <input
            type="number"
            {...register('autoApproveThreshold', { valueAsNumber: true })}
            min="0"
            max="100"
            className="config-input"
            placeholder="0"
          />
          <span className="text-sm shrink-0" style={{ color: '#64748b' }}>%</span>
        </div>
        <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>
          Auto-approve if candidate risk score is below this %.
        </p>
        {errors.autoApproveThreshold && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.autoApproveThreshold.message}</p>}
      </div>
    </form>
  );
};
