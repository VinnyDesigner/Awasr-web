import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Camera,
  Crosshair,
  Save,
  Send,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { SURVEY_QUESTIONS, INITIAL_SURVEYS } from '../data/fieldDataset';
import { FieldStatusPill, GpsStatusChip } from '../components/MobileUI';
import { acquireFieldGps } from '../services/deviceAdapters';
import { FieldSurveyRecord } from '../contracts/sharedApiContract';

export const FieldSurveyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    surveys,
    saveSurvey,
    evidences,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    pushToast,
  } = useFieldStore();

  const surveyKey = id || 'SRV-2026-0068';
  const initial = surveys[surveyKey] || INITIAL_SURVEYS['SRV-2026-0068'];

  const [survey, setSurvey] = useState<FieldSurveyRecord>(initial);
  const [validationError, setValidationError] = useState<string | null>(null);

  const visibleQuestions = useMemo(() => {
    return SURVEY_QUESTIONS.filter((q) => {
      if (!q.conditionalOn) return true;
      return survey.answers[q.conditionalOn.questionId] === q.conditionalOn.value;
    });
  }, [survey.answers]);

  const requiredQuestions = visibleQuestions.filter((q) => q.required);
  const answeredRequired = requiredQuestions.filter(
    (q) => survey.answers[q.id] !== undefined && String(survey.answers[q.id]).trim() !== ''
  );
  const progressPct = Math.round((answeredRequired.length / Math.max(1, requiredQuestions.length)) * 100);

  const surveyPhotos = evidences.filter((e) => e.surveyId === survey.id || e.workOrderId === survey.workOrderId);

  const updateAnswer = (qId: string, val: string | number | boolean) => {
    setSurvey((prev) => {
      const updated = {
        ...prev,
        answers: { ...prev.answers, [qId]: val },
        lastAutoSaved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      return updated;
    });
  };

  const handleSave = (submit: boolean) => {
    setValidationError(null);
    if (submit) {
      const missing = requiredQuestions.filter(
        (q) => survey.answers[q.id] === undefined || String(survey.answers[q.id]).trim() === ''
      );
      if (missing.length > 0) {
        setValidationError(`Please answer required question: "${missing[0].label}"`);
        return;
      }
    }
    saveSurvey(survey, submit);
    pushToast({
      type: 'success',
      title: submit ? 'Survey Submitted & Queued' : 'Offline Draft Auto-Saved',
      message: `${survey.id} (${survey.surveyType})`,
    });
    if (submit) navigate('/sync');
  };

  return (
    <div className="p-3.5 pb-28 space-y-3.5">
      {/* Survey Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-extrabold text-[#74158C]">{survey.id}</span>
          <FieldStatusPill status={survey.businessStatus} />
        </div>
        <div className="text-[15px] font-extrabold text-[#172033]">
          Work Order: {survey.workOrderId}
        </div>
        <p className="text-xs text-slate-500">
          {survey.locationLabel} • {survey.assignedEngineer}
        </p>

        {/* Survey Type Selector */}
        <div className="pt-1">
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Survey Category</label>
          <select
            value={survey.surveyType}
            onChange={(e) =>
              setSurvey((s) => ({ ...s, surveyType: e.target.value as FieldSurveyRecord['surveyType'] }))
            }
            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
          >
            <option>Route survey</option>
            <option>Site inspection</option>
            <option>Infrastructure verification</option>
            <option>New area survey</option>
            <option>Survey management</option>
          </select>
        </div>

        {/* Progress Bar */}
        <div className="pt-1">
          <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
            <span>Required Completion ({answeredRequired.length}/{requiredQuestions.length})</span>
            <span className="text-[#009CA6]">
              {progressPct}% • Saved {survey.lastAutoSaved || 'Now'}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#74158C] to-[#009CA6] rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Returned for Correction Toggle / Banner */}
      {survey.businessStatus === 'Returned for Correction' ? (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
          <RotateCcw className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Returned for Correction:</strong>{' '}
            {survey.supervisorNote || 'Please verify route obstruction clearance and resubmit.'}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() =>
            setSurvey((s) => ({
              ...s,
              businessStatus: 'Returned for Correction',
              supervisorNote: 'QA requested updated chamber duct availability photo before approval.',
            }))
          }
          className="text-[11px] font-bold text-slate-500 underline"
        >
          Preview Returned-for-Correction State
        </button>
      )}

      {/* GPS Chip */}
      <GpsStatusChip
        gps={currentGps}
        thresholdM={gpsAccuracyThresholdM}
        onRefresh={async () => {
          const fix = await acquireFieldGps(gpsMode, survey.coordinates, gpsAccuracyThresholdM);
          setCurrentGps(fix);
          pushToast({ type: fix.errorState ? 'warning' : 'success', title: fix.message });
        }}
      />

      {/* Configurable Dynamic Form */}
      <div className="space-y-3">
        {visibleQuestions.map((q) => (
          <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2 text-xs">
            <label className="block font-bold text-[#172033]">
              {q.label} {q.required && <span className="text-rose-600">*</span>}
            </label>

            {q.type === 'radio' && q.options && (
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateAnswer(q.id, opt)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl border font-bold ${
                      survey.answers[q.id] === opt
                        ? 'bg-[#74158C] text-white border-[#74158C]'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.type === 'dropdown' && q.options && (
              <select
                value={String(survey.answers[q.id] || '')}
                onChange={(e) => updateAnswer(q.id, e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                <option value="">Select...</option>
                {q.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {q.type === 'numeric' && (
              <input
                type="number"
                value={String(survey.answers[q.id] ?? '')}
                onChange={(e) => updateAnswer(q.id, Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 font-mono"
              />
            )}

            {q.type === 'text' && (
              <textarea
                rows={2}
                value={String(survey.answers[q.id] || '')}
                onChange={(e) => updateAnswer(q.id, e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            )}

            {q.type === 'checkbox' && (
              <label className="flex items-center gap-2.5 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(survey.answers[q.id])}
                  onChange={(e) => updateAnswer(q.id, e.target.checked)}
                  className="w-4 h-4 accent-[#74158C]"
                />
                <span className="font-medium text-slate-700">Yes, flag for engineering follow-up</span>
              </label>
            )}
          </div>
        ))}
      </div>

      {/* Survey Evidence */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#172033]">Survey Evidence ({surveyPhotos.length})</span>
          <button
            type="button"
            onClick={() => navigate(`/capture/evidence?survey=${survey.id}&wo=${survey.workOrderId}`)}
            className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#74158C] font-bold flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" /> Attach Photo
          </button>
        </div>
        {surveyPhotos.map((p) => (
          <div key={p.id} className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate font-medium">{p.description}</span>
          </div>
        ))}
      </div>

      {validationError && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Sticky Footer */}
      <div className="fixed sm:absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 pb-safe flex items-center gap-2 z-40">
        <button
          type="button"
          onClick={() => handleSave(false)}
          className="min-h-[46px] px-4 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1"
        >
          <Save className="w-4 h-4" /> Save Draft
        </button>
        <button
          type="button"
          onClick={() => handleSave(true)}
          className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          {survey.businessStatus === 'Returned for Correction' ? 'Resubmit Survey' : 'Submit Survey'}
        </button>
      </div>
    </div>
  );
};
