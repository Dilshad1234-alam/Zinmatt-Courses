import { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Edit3,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';

const formatValidityDateTime = (value) => {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const formatApplicableLabel = (scope) => {
  if (scope === 'BUNDLE') return '9-Day Bundle Only';
  if (scope === 'SINGLE_DAY') return 'Single Day Only';
  return 'All Courses & Bundle';
};

const getStatusBadgeProps = (status) => {
  if (status === 'Active') {
    return {
      label: 'Active',
      className: 'bg-[#ff6100] text-[#ffffff]',
    };
  }
  if (status === 'Scheduled') {
    return {
      label: 'Scheduled',
      className: 'bg-[#f8f8f8] text-[#000000] border border-[#000000]',
    };
  }
  if (status === 'Disabled') {
    return {
      label: 'Paused',
      className: 'bg-[#f8f8f8] text-[#525252] border border-[#e5e5e5]',
    };
  }
  if (status === 'Usage Limit Reached') {
    return {
      label: 'Limit Reached',
      className: 'bg-[#000000] text-[#ff6100]',
    };
  }
  return {
    label: 'Expired',
    className: 'bg-[#000000] text-[#ffffff]',
  };
};

export default function CouponsManager({
  coupons = [],
  summary = {
    totalCoupons: 0,
    activeCoupons: 0,
    scheduledCount: 0,
    expiringSoonCount: 0,
    totalRedemptions: 0,
  },
  saving = false,
  onOpenCreate,
  onOpenEdit,
  onToggleActive,
  onOpenDelete,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredCoupons = useMemo(() => {
    const query = searchQuery.trim().toUpperCase();
    return coupons.filter((coupon) => {
      if (query && !String(coupon.code || '').includes(query)) {
        return false;
      }
      if (statusFilter) {
        if (statusFilter === 'Paused' && coupon.status !== 'Disabled') return false;
        if (statusFilter !== 'Paused' && coupon.status !== statusFilter) return false;
      }
      return true;
    });
  }, [coupons, searchQuery, statusFilter]);

  const scheduledAndExpiring =
    Number(summary.scheduledCount || 0) + Number(summary.expiringSoonCount || 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
              Total Coupons
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#000000] text-[#ffffff] flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
            {summary.totalCoupons ?? coupons.length}
          </h2>
        </div>

        <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
              Active Coupons
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#ff6100] text-[#ffffff] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
            {summary.activeCoupons ?? 0}
          </h2>
        </div>

        <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
              Scheduled / Expiring Soon
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e5e5e5] text-[#ff6100] flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
            {scheduledAndExpiring}
          </h2>
        </div>

        <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
              Total Redemptions
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e5e5e5] text-[#000000] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
            {summary.totalRedemptions ?? 0}
          </h2>
        </div>
      </div>

      {/* Coupons Management Table Section */}
      <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-lg text-[#000000]">
              Coupons Management
            </h2>
            <p className="font-body text-xs text-[#525252]">
              Create, schedule, pause, extend expiry, and track redemptions synced to Cart checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code..."
                className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg pl-9 pr-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Paused">Paused</option>
              <option value="Expired">Expired</option>
              <option value="Usage Limit Reached">Limit Reached</option>
            </select>

            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f8f8f8] border-b border-[#e5e5e5] font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
                <th className="py-3 px-5">Coupon Code</th>
                <th className="py-3 px-5">Discount</th>
                <th className="py-3 px-5">Applicable To</th>
                <th className="py-3 px-5">Validity Window</th>
                <th className="py-3 px-5">Usage</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5] font-body text-sm">
              {filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-5 text-center text-[#525252]">
                    No coupons found. Click <strong>+ Create Coupon</strong> to add your first promo code.
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => {
                  const badge = getStatusBadgeProps(coupon.status);
                  return (
                    <tr key={coupon.id} className="hover:bg-[#f8f8f8]/70">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span className="inline-block font-mono text-xs sm:text-sm font-bold tracking-wider bg-[#000000] text-[#ffffff] px-3 py-1 rounded-lg">
                          {coupon.code}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 font-bold text-[#ff6100] whitespace-nowrap">
                        {coupon.label}
                      </td>

                      <td className="py-3.5 px-5 text-xs font-semibold text-[#000000] whitespace-nowrap">
                        {formatApplicableLabel(coupon.applicableTo)}
                      </td>

                      <td className="py-3.5 px-5 text-xs text-[#525252] min-w-[230px]">
                        <span className="block text-[#000000] font-medium">
                          {formatValidityDateTime(coupon.validFrom)} &rarr;{' '}
                          {formatValidityDateTime(coupon.expiresAt)}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              coupon.status === 'Expired'
                                ? 'bg-[#000000] text-[#ffffff]'
                                : coupon.expiringSoon && coupon.status === 'Active'
                                  ? 'bg-[#ff6100] text-[#ffffff]'
                                  : 'bg-[#f8f8f8] border border-[#e5e5e5] text-[#525252]'
                            }`}
                          >
                            {coupon.remainingLabel}
                          </span>
                          {coupon.expiringSoon && coupon.status === 'Active' && (
                            <span className="text-[11px] font-bold text-[#ff6100]">
                              Expiring soon
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-xs font-bold text-[#000000] whitespace-nowrap">
                        {coupon.usedCount} /{' '}
                        {coupon.maxUses !== null && coupon.maxUses !== undefined
                          ? coupon.maxUses
                          : '∞'}
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`inline-block font-body text-xs font-bold uppercase px-2.5 py-1 rounded-full ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => onToggleActive(coupon)}
                            className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#e5e5e5] bg-[#ffffff] hover:border-[#ff6100] text-[#000000] disabled:opacity-60 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                            title={coupon.isActive ? 'Pause coupon' : 'Activate coupon'}
                          >
                            {coupon.isActive ? (
                              <>
                                <PauseCircle className="w-3.5 h-3.5 text-[#525252]" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <PlayCircle className="w-3.5 h-3.5 text-[#ff6100]" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenEdit(coupon)}
                            className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenDelete(coupon)}
                            className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
