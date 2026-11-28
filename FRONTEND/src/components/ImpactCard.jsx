import React from 'react'

const toneStyles = {
    orange: {
        icon: 'bg-primary/10 text-primary',
        glow: 'bg-primary/10',
        bar: 'bg-primary',
    },
    green: {
        icon: 'bg-emerald-50 text-emerald-600',
        glow: 'bg-emerald-100/60',
        bar: 'bg-emerald-500',
    },
    blue: {
        icon: 'bg-sky-50 text-sky-600',
        glow: 'bg-sky-100/60',
        bar: 'bg-sky-500',
    },
    violet: {
        icon: 'bg-violet-50 text-violet-600',
        glow: 'bg-violet-100/60',
        bar: 'bg-violet-500',
    },
}

const ImpactCard = ({ title, value, caption, badge, icon, tone = 'orange' }) => {
    const colors = toneStyles[tone] || toneStyles.orange

    return (
        <div className='group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl'>
            <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl transition-opacity group-hover:opacity-80 ${colors.glow}`} />

            <div className='relative flex items-start justify-between gap-4'>
                <div className='min-w-0'>
                    <p className='text-sm font-medium text-gray-500'>{title}</p>
                    <p className='mt-3 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl'>
                        {value}
                    </p>
                </div>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${colors.icon}`}>
                    {icon}
                </span>
            </div>

            <div className='relative mt-6 flex items-center justify-between gap-3 border-t border-gray-100 pt-4'>
                <p className='text-xs text-gray-500'>{caption}</p>
                {badge && (
                    <span className='inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-600'>
                        <span className={`h-1.5 w-1.5 rounded-full ${colors.bar}`} />
                        {badge}
                    </span>
                )}
            </div>
        </div>
    )
}

export default ImpactCard
