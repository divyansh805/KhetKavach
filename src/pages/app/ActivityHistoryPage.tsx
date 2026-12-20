import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BookmarkCheck, Calendar, Eye, Handshake, Sunrise, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { RiskLabel } from '../../components/StatusIndicator';
import { WinterPlanView } from '../../components/WinterPlanView';
import { useFarmContext } from '../../context/FarmContext';
import { translateDistrictLabel } from '../../data/indianDistricts';
import { localizeDemoLabel } from '../../data/villageSupportData';
import { t, UI_COPY } from '../../i18n/translations';
import type { SavedPlanRecord, TransferHistoryItem } from '../../types/khetkavach';

export const ActivityHistoryPage: React.FC = () => {
  const {
    savedPlans,
    removeSavedPlan,
    transferHistory,
    morningObservations,
    notifications,
    markAllNotificationsRead,
    language,
  } = useFarmContext();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'plans' | 'morning' | 'transfers' | 'alerts'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<SavedPlanRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SavedPlanRecord | null>(null);

  const formatActionType = (type: TransferHistoryItem['actionType']) => {
    const map: Record<TransferHistoryItem['actionType'], { en: string; hi: string }> = {
      request_sent: { en: 'Request Sent', hi: 'अनुरोध भेजा गया' },
      claim_approved: { en: 'Claim Approved', hi: 'दावा स्वीकृत' },
      claim_declined: { en: 'Claim Declined', hi: 'दावा अस्वीकृत' },
      transfer_completed: { en: 'Transfer Completed', hi: 'हस्तांतरण पूर्ण' },
      request_cancelled: { en: 'Cancelled', hi: 'रद्द किया गया' },
      listing_expired: { en: 'Expired', hi: 'अवधि समाप्त' },
    };
    return isHi ? map[type].hi : map[type].en;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#183D2B]/12 pb-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183D2B]">
            {t(UI_COPY.sidebar.history, language)}
          </h2>
          <p className="mt-1 text-base text-[#183D2B]/80">
            {isHi
              ? 'पिछली सुरक्षा योजनाएं, सुबह की जांच लॉग, गाँव सहयोग लेनदेन और अलर्ट इतिहास देखें।'
              : 'Review saved protection plans, morning check logs, village requests, and alert history.'}
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#183D2B]/15 bg-[#FAF7F0] p-1 shrink-0">
          {[
            { id: 'plans' as const, label: isHi ? `योजनाएं (${savedPlans.length})` : `Plans (${savedPlans.length})` },
            {
              id: 'morning' as const,
              label: isHi
                ? `सुबह की जांच (${morningObservations.length})`
                : `Morning Logs (${morningObservations.length})`,
            },
            {
              id: 'transfers' as const,
              label: isHi
                ? `गाँव सहयोग (${transferHistory.length})`
                : `Village Log (${transferHistory.length})`,
            },
            {
              id: 'alerts' as const,
              label: isHi ? `अलर्ट (${notifications.length})` : `Alerts (${notifications.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#183D2B] text-[#F5F0E6]'
                  : 'text-[#183D2B]/80 hover:text-[#183D2B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'plans' && (
        <>
          {savedPlans.length === 0 ? (
            <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-10 text-center max-w-xl mx-auto">
              <BookmarkCheck className="mx-auto w-10 h-10 text-[#183D2B]/45" aria-hidden="true" />
              <h3 className="mt-3 font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'अभी कोई सहेजी गई योजना नहीं है' : 'No Saved Protection Plans Yet'}
              </h3>
              <p className="mt-1.5 text-base text-[#183D2B]/75">
                {isHi
                  ? 'आज की शीत तैयारी में जाकर योजना सहेजें।'
                  : "Generate a protection plan in Today's Winter Prep and save a snapshot to track it here."}
              </p>
              <Link
                to="/app/planner"
                className="mt-5 min-h-[48px] inline-flex items-center rounded-xl bg-[#183D2B] px-6 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
              >
                {t(UI_COPY.overview.openTaiyariCta, language)}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {savedPlans.map((record) => {
                const shortages = record.plan.resourceGaps.filter((g) => g.status === 'Shortage').length;
                return (
                  <article
                    key={record.id}
                    className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 flex flex-col justify-between gap-4 hover:border-[#E8A72E] transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-xl font-bold text-[#183D2B]">
                          {record.title}
                        </h3>
                        <RiskLabel risk={record.plan.overallRiskLevel} lang={language} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/75 font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" aria-hidden="true" />
                          {new Date(record.createdAt).toLocaleDateString()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">
                          {record.farmSnapshot.location.district
                            ? translateDistrictLabel(record.farmSnapshot.location.district, language)
                            : isHi
                            ? 'मेरा खेत'
                            : 'Farm'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {shortages} {isHi ? 'कमी' : 'shortages'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#183D2B]/10">
                      <button
                        type="button"
                        onClick={() => setSelectedPlan(record)}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
                      >
                        <Eye className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                        <span>{isHi ? 'विवरण देखें' : 'View Plan'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(record)}
                        aria-label={`Delete saved plan ${record.title}`}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/25 px-4 py-2 text-sm font-semibold text-[#183D2B] hover:bg-[#E8A72E]/20"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>{isHi ? 'हटाएं' : 'Delete'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'morning' && (
        <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-[#183D2B] inline-flex items-center gap-2">
              <Sunrise className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'सुबह की जांच लॉग' : 'Morning-After Check Logs'}</span>
            </h3>
            <Link
              to="/app/planner"
              className="min-h-[44px] inline-flex items-center text-sm font-bold text-[#183D2B] underline"
            >
              {isHi ? 'नई जांच दर्ज करें' : 'Record New Check'}
            </Link>
          </div>
          {morningObservations.length === 0 ? (
            <p className="text-base text-[#183D2B]/75">
              {isHi
                ? 'अभी कोई सुबह की जांच दर्ज नहीं की गई है।'
                : 'No morning checks recorded yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {morningObservations.map((obs) => (
                <div
                  key={obs.id}
                  className="rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4 space-y-2 text-base"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-mono font-bold text-[#183D2B]/75">
                      {new Date(obs.recordedAt).toLocaleString()}
                    </span>
                    <span className="rounded bg-[#183D2B]/10 px-3 py-1 font-semibold text-[#183D2B]">
                      {obs.recommendedActionsCompleted === false
                        ? isHi
                          ? 'कार्य अधूरे रहे'
                          : 'Actions Incomplete'
                        : isHi
                        ? 'पिछले कार्य पूर्ण'
                        : 'Actions Completed'}
                    </span>
                  </div>
                  <p className="font-semibold text-[#183D2B]">{t(obs.nextNightAdjustment, language)}</p>
                  {obs.newProblemObserved && obs.newProblemNote && (
                    <p className="text-sm text-[#183D2B]/85">
                      <strong>{isHi ? 'नई समस्या:' : 'New Observation:'}</strong> {obs.newProblemNote}
                    </p>
                  )}
                  {obs.notes && (
                    <p className="text-sm text-[#183D2B]/75">
                      {isHi ? 'टिप्पणी:' : 'Note:'} {obs.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'transfers' && (
        <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-[#183D2B] inline-flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>
                {isHi
                  ? 'गाँव सहयोग दावे व हस्तांतरण'
                  : 'Resource Requests, Claims & Transfers'}
              </span>
            </h3>
            <Link
              to="/app/village"
              className="min-h-[44px] inline-flex items-center text-sm font-bold text-[#183D2B] underline"
            >
              {isHi ? 'गाँव सहयोग खोलें' : 'Manage in Village Cooperation'}
            </Link>
          </div>
          {transferHistory.length === 0 ? (
            <p className="text-base text-[#183D2B]/75 py-4 text-center">
              {isHi
                ? 'अभी कोई वास्तविक संसाधन अनुरोध उपलब्ध नहीं है।'
                : 'No real village resource transfers or requests recorded yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {transferHistory.map((tr) => (
                <div
                  key={tr.id}
                  className="rounded-xl border border-[#183D2B]/10 bg-[#F5F0E6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-base font-bold text-[#183D2B]">
                      {localizeDemoLabel(tr.donorName, language)} →{' '}
                      {localizeDemoLabel(tr.recipientName, language)}
                    </p>
                    <p className="mt-1 text-sm text-[#183D2B]/85">
                      {tr.quantity} {t(tr.unit, language)} {t(tr.resourceLabel, language)} ·{' '}
                      {t(tr.note, language)}
                    </p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <span className="inline-block text-sm font-bold bg-[#E8A72E]/30 text-[#183D2B] px-3 py-1 rounded">
                      {formatActionType(tr.actionType)}
                    </span>
                    <p className="mt-1 text-sm font-mono tabular-nums text-[#183D2B]/70">
                      {new Date(tr.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'alerts' && (
        <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-[#183D2B] inline-flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'चेतावनी और सूचना इतिहास' : 'Alert History'}</span>
            </h3>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="min-h-[44px] px-2 text-sm font-semibold text-[#183D2B] underline"
            >
              {isHi ? 'सभी पढ़ा हुआ चिह्नित करें' : 'Mark all read'}
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="text-base text-[#183D2B]/75 py-4 text-center">
              {isHi ? 'अभी कोई चेतावनी या सूचना नहीं है।' : 'No alert notifications yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.map((al) => (
                <div
                  key={al.id}
                  className={`rounded-xl border p-4 ${
                    al.read
                      ? 'border-[#183D2B]/10 bg-[#F5F0E6]'
                      : 'border-[#E8A72E]/60 bg-[#E8A72E]/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-base font-bold text-[#183D2B]">
                      {t(al.title, language)}
                    </p>
                    <span className="text-sm font-mono tabular-nums text-[#183D2B]/70">
                      {new Date(al.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base leading-relaxed text-[#183D2B]/85">
                    {t(al.message, language)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPlan.title}
        >
          <div
            className="fixed inset-0 bg-[#183D2B]/65 backdrop-blur-xs"
            onClick={() => setSelectedPlan(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#F5F0E6] border border-[#183D2B]/15 p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-[#183D2B]/12 pb-4 mb-6">
              <div>
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {selectedPlan.title}
                </h3>
                <p className="text-sm text-[#183D2B]/75 font-mono">
                  {new Date(selectedPlan.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close plan modal"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#183D2B]/20 hover:bg-[#183D2B]/8"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <WinterPlanView plan={selectedPlan.plan} language={language} />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={isHi ? 'सहेजी गई योजना हटाएं?' : 'Delete Saved Plan?'}
        description={
          isHi
            ? `क्या आप वाकई "${deleteTarget?.title}" को हटाना चाहते हैं?`
            : `Are you sure you want to remove "${deleteTarget?.title}"?`
        }
        confirmLabel={isHi ? 'हटाएं' : 'Delete Plan'}
        cancelLabel={isHi ? 'रद्द करें' : 'Cancel'}
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeSavedPlan(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
