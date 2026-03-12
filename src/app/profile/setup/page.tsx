import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { ProfileSetupFlow } from "@/features/profile/components/profile-setup-flow";

const steps = [
  "陕西常住城市",
  "是否陕西本地",
  "身高区间",
  "职业信息",
  "学历背景",
  "婚姻情况",
  "年龄偏好",
  "偏好城市",
  "交往节奏",
  "自我介绍",
  "真实头像"
];

export default function ProfileSetupPage() {
  return (
    <Shell
      eyebrow="Profile Setup"
      title="像聊天一样，慢慢把你介绍清楚"
      description="第一次来不用面对长表单。我们只问最影响推荐质量的几件事，完成后就能开始看今日卡片。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">Questions</p>
            <ul className="mt-4 space-y-3 font-body text-sm text-sand/80">
              {steps.map((step, index) => (
                <li key={step} className={index === 0 ? "text-white" : ""}>
                  {index + 1}. {step}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            这套问答会优先帮你完成首轮匹配所需的信息，不会要求一次性填完所有细节。
          </div>
          <Link className="inline-flex rounded-full border border-white/15 px-4 py-3 font-body text-sm" href="/discover">
            预览推荐页
          </Link>
        </div>
      }
    >
      <ProfileSetupFlow />
    </Shell>
  );
}
