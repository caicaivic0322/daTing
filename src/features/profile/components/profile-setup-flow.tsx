"use client";

import Image from "next/image";
import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { QuestionStep } from "@/features/profile/components/question-step";
import { readClientSession } from "@/lib/session";
import type { Preference, Profile, ProfileMedia } from "@/lib/types";
import { apiRequest } from "@/services/api-client";

type ProfileResponse = {
  profile: Profile;
  preference: Preference;
  media: ProfileMedia[];
};

type StepOption = {
  label: string;
  value: string;
};

const shaanxiCityOptions: StepOption[] = [
  { label: "西安", value: "西安" },
  { label: "咸阳", value: "咸阳" },
  { label: "宝鸡", value: "宝鸡" },
  { label: "渭南", value: "渭南" },
  { label: "延安", value: "延安" },
  { label: "榆林", value: "榆林" },
  { label: "汉中", value: "汉中" },
  { label: "安康", value: "安康" },
  { label: "商洛", value: "商洛" },
  { label: "铜川", value: "铜川" }
];

const occupationOptions: StepOption[] = [
  { label: "工程师 / 技术", value: "工程师" },
  { label: "教师 / 教培", value: "教师" },
  { label: "医生 / 医疗", value: "医生" },
  { label: "设计 / 创意", value: "设计师" },
  { label: "运营 / 产品", value: "产品经理" },
  { label: "行政 / 财务", value: "行政 / 财务" },
  { label: "个体经营", value: "个体经营" },
  { label: "学生 / 深造中", value: "学生" }
];

const localResidentOptions: StepOption[] = [
  { label: "陕西本地人", value: "local" },
  { label: "来陕西发展", value: "non_local" }
];

const heightOptions: StepOption[] = [
  { label: "160-165 cm", value: "163" },
  { label: "166-169 cm", value: "168" },
  { label: "170-175 cm", value: "172" },
  { label: "176-180 cm", value: "178" },
  { label: "181 cm 以上", value: "183" }
];

const educationOptions: StepOption[] = [
  { label: "大专", value: "大专" },
  { label: "本科", value: "本科" },
  { label: "硕士", value: "硕士" },
  { label: "博士", value: "博士" }
];

const maritalStatusOptions: StepOption[] = [
  { label: "未婚", value: "never_married" },
  { label: "离异未育", value: "divorced_no_children" },
  { label: "离异有孩子", value: "divorced_with_children" }
];

const ageRangeOptions: StepOption[] = [
  { label: "22-28 岁", value: "22-28" },
  { label: "24-30 岁", value: "24-30" },
  { label: "26-32 岁", value: "26-32" },
  { label: "28-35 岁", value: "28-35" }
];

const intentOptions: StepOption[] = [
  { label: "认真交往", value: "serious_relationship" },
  { label: "先认识了解", value: "get_to_know" }
];

const totalSteps = 11;

const stepEncouragement = [
  "完成这些问题后，我们就能开始给你推荐更合适的人。",
  "这一步会帮助系统判断你的生活圈和定居预期。",
  "基础资料越清楚，推荐卡片就越像样。",
  "对方会先看到这些信息，所以尽量真实、简洁。",
  "继续保持，已经快完成一半了。",
  "把重要信息说清楚，比写得漂亮更有用。",
  "偏好先给个范围就行，后面还能调整。",
  "同城或近城优先，会更容易走到线下见面。",
  "关系预期越明确，聊天越不容易跑偏。",
  "这段自我介绍会直接影响别人是否愿意多看你一眼。",
  "最后一步放上真实头像，就可以开始今日推荐。"
];

function getAgeRangeValue(preference: Preference) {
  return `${preference.preferredMinAge}-${preference.preferredMaxAge}`;
}

function parseAgeRange(value: string) {
  const [min, max] = value.split("-").map(Number);
  return {
    preferredMinAge: min,
    preferredMaxAge: max
  };
}

function createAvatarMedia(userId: string, url: string): ProfileMedia {
  return {
    id: `media-${userId}-avatar`,
    userId,
    url,
    sortOrder: 0
  };
}

export function ProfileSetupFlow() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("正在读取当前资料...");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [preference, setPreference] = useState<Preference | null>(null);
  const [media, setMedia] = useState<ProfileMedia[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedLocalResident, setSelectedLocalResident] = useState("");
  const [selectedHeight, setSelectedHeight] = useState("");
  const [selectedOccupation, setSelectedOccupation] = useState("");
  const [selectedEducation, setSelectedEducation] = useState("");
  const [selectedMaritalStatus, setSelectedMaritalStatus] = useState("");
  const [selectedAgeRange, setSelectedAgeRange] = useState("");
  const [selectedPreferredCity, setSelectedPreferredCity] = useState("");
  const [selectedIntent, setSelectedIntent] = useState("");
  const [bioDraft, setBioDraft] = useState("");

  useEffect(() => {
    const session = readClientSession();

    if (!session) {
      setMessage("请先登录后再填写资料。");
      setIsLoading(false);
      return;
    }

    const userId = session.userId;
    let active = true;

    async function loadProfile() {
      try {
        const result = await apiRequest<ProfileResponse>(`/api/profile?userId=${encodeURIComponent(userId)}`, {
          method: "GET"
        });

        if (!active) {
          return;
        }

        setProfile(result.profile);
        setPreference(result.preference);
        setMedia(result.media);
        setSelectedCity(result.profile.city);
        setSelectedLocalResident(
          typeof result.profile.isShaanxiLocal === "boolean" ? (result.profile.isShaanxiLocal ? "local" : "non_local") : ""
        );
        setSelectedHeight(result.profile.heightCm ? String(result.profile.heightCm) : "");
        setSelectedOccupation(result.profile.occupation);
        setSelectedEducation(result.profile.education);
        setSelectedMaritalStatus(result.profile.maritalStatus ?? "");
        setSelectedAgeRange(getAgeRangeValue(result.preference));
        setSelectedPreferredCity(result.preference.preferredCity ?? result.profile.city);
        setSelectedIntent(result.preference.intent);
        setBioDraft(result.profile.bio);
        setMessage("已加载当前资料，可以继续完善。");
      } catch (error) {
        if (active) {
          setMessage(error instanceof Error ? error.message : "读取资料失败");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function handleNext() {
    setCurrentStep((value) => Math.min(value + 1, totalSteps - 1));
  }

  function handleBack() {
    setCurrentStep((value) => Math.max(value - 1, 0));
  }

  async function handleAvatarUpload(file: File | null) {
    if (!profile || !file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";

      if (!result) {
        setMessage("头像读取失败，请重新选择。");
        return;
      }

      setMedia([createAvatarMedia(profile.userId, result)]);
      setMessage("头像已添加，保存后会写入当前资料。");
    };

    reader.readAsDataURL(file);
  }

  async function handleSave() {
    if (!profile || !preference) {
      return;
    }

    setIsSaving(true);

    try {
      const ageRange = parseAgeRange(selectedAgeRange);
      const result = await apiRequest<ProfileResponse>("/api/profile", {
        method: "POST",
        body: {
          profile: {
            ...profile,
            city: selectedCity,
            isShaanxiLocal: selectedLocalResident === "local",
            heightCm: Number(selectedHeight),
            occupation: selectedOccupation,
            education: selectedEducation,
            maritalStatus: selectedMaritalStatus,
            bio: bioDraft
          },
          preference: {
            ...preference,
            ...ageRange,
            preferredCity: selectedPreferredCity,
            intent: selectedIntent
          },
          media
        }
      });

      setProfile(result.profile);
      setPreference(result.preference);
      setMedia(result.media);
      setMessage("资料已保存，开始进入推荐页。");

      startTransition(() => {
        router.push("/discover");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  }

  function canMoveForward() {
    switch (currentStep) {
      case 0:
        return Boolean(selectedCity);
      case 1:
        return Boolean(selectedLocalResident);
      case 2:
        return Boolean(selectedHeight);
      case 3:
        return Boolean(selectedOccupation);
      case 4:
        return Boolean(selectedEducation);
      case 5:
        return Boolean(selectedMaritalStatus);
      case 6:
        return Boolean(selectedAgeRange);
      case 7:
        return Boolean(selectedPreferredCity);
      case 8:
        return Boolean(selectedIntent);
      case 9:
        return Boolean(bioDraft.trim());
      case 10:
        return media.length > 0;
      default:
        return false;
    }
  }

  function renderCurrentStep() {
    if (!profile || !preference) {
      return null;
    }

    if (currentStep === 0) {
      return (
        <QuestionStep
          currentStep={1}
          hint="仅限陕西省内城市，方便做更真实的本地推荐。"
          options={shaanxiCityOptions}
          question="你现在常住在陕西哪个城市？"
          selectedValue={selectedCity}
          totalSteps={totalSteps}
          onSelect={setSelectedCity}
        />
      );
    }

    if (currentStep === 1) {
      return (
        <QuestionStep
          currentStep={2}
          hint="是否陕西本地会影响推荐时对生活圈和定居预期的判断。"
          options={localResidentOptions}
          question="你是陕西本地人，还是来陕西工作生活？"
          selectedValue={selectedLocalResident}
          totalSteps={totalSteps}
          onSelect={setSelectedLocalResident}
        />
      );
    }

    if (currentStep === 2) {
      return (
        <QuestionStep
          currentStep={3}
          hint="先用区间快速完成填写，后续如有需要可以再细化。"
          options={heightOptions}
          question="你的身高大概在哪个区间？"
          selectedValue={selectedHeight}
          totalSteps={totalSteps}
          onSelect={setSelectedHeight}
        />
      );
    }

    if (currentStep === 3) {
      return (
        <QuestionStep
          currentStep={4}
          hint="职业会展示在推荐卡片里，帮助对方快速了解你的生活状态。"
          options={occupationOptions}
          question="你现在主要从事什么工作？"
          selectedValue={selectedOccupation}
          totalSteps={totalSteps}
          onSelect={setSelectedOccupation}
        />
      );
    }

    if (currentStep === 4) {
      return (
        <QuestionStep
          currentStep={5}
          hint="教育背景不是门槛，但能帮助平台做更稳妥的推荐。"
          options={educationOptions}
          question="你的最高学历是？"
          selectedValue={selectedEducation}
          totalSteps={totalSteps}
          onSelect={setSelectedEducation}
        />
      );
    }

    if (currentStep === 5) {
      return (
        <QuestionStep
          currentStep={6}
          hint="婚姻情况会直接影响推荐和沟通预期，建议如实填写。"
          options={maritalStatusOptions}
          question="你目前的婚姻情况是？"
          selectedValue={selectedMaritalStatus}
          totalSteps={totalSteps}
          onSelect={setSelectedMaritalStatus}
        />
      );
    }

    if (currentStep === 6) {
      return (
        <QuestionStep
          currentStep={7}
          hint="先给一个大致年龄范围，后面还可以继续调整。"
          options={ageRangeOptions}
          question="你希望优先认识哪个年龄段的人？"
          selectedValue={selectedAgeRange}
          totalSteps={totalSteps}
          onSelect={setSelectedAgeRange}
        />
      );
    }

    if (currentStep === 7) {
      return (
        <QuestionStep
          currentStep={8}
          hint="同样限定在陕西省内，方便后续线下见面。"
          options={shaanxiCityOptions}
          question="你希望优先认识陕西哪个城市的人？"
          selectedValue={selectedPreferredCity}
          totalSteps={totalSteps}
          onSelect={setSelectedPreferredCity}
        />
      );
    }

    if (currentStep === 8) {
      return (
        <QuestionStep
          currentStep={9}
          hint="把关系预期说清楚，后续推荐和聊天会更准确。"
          options={intentOptions}
          question="你这次更偏向哪种认识节奏？"
          selectedValue={selectedIntent}
          totalSteps={totalSteps}
          onSelect={setSelectedIntent}
        />
      );
    }

    if (currentStep === 9) {
      return (
        <section className="space-y-5 rounded-[1.75rem] border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-blush px-3 py-1 font-body text-xs font-semibold uppercase tracking-[0.25em] text-ember">
              Step 10 / {totalSteps}
            </span>
            <span className="font-body text-sm text-black/45">90%</span>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-3xl text-ink">用一段话介绍你自己</h2>
            <p className="font-body text-sm leading-6 text-black/60">建议写真实一点，比如生活状态、兴趣习惯、希望遇到怎样的人。</p>
          </div>
          <div className="space-y-3">
            <label className="font-body text-sm font-semibold text-ink" htmlFor="profile-bio">
              自我介绍
            </label>
            <textarea
              id="profile-bio"
              className="min-h-36 w-full rounded-[1.25rem] border border-black/10 bg-[#fffaf5] px-4 py-4 font-body text-sm leading-6 outline-none transition focus:border-ember"
              placeholder="例如：在西安工作五年，平时喜欢徒步、羽毛球和逛展，希望认识一个真诚、情绪稳定的人。"
              value={bioDraft}
              onChange={(event) => setBioDraft(event.target.value)}
            />
          </div>
        </section>
      );
    }

    return (
      <section className="space-y-5 rounded-[1.75rem] border border-black/10 bg-white p-6">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-blush px-3 py-1 font-body text-xs font-semibold uppercase tracking-[0.25em] text-ember">
            Step 11 / {totalSteps}
          </span>
          <span className="font-body text-sm text-black/45">100%</span>
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl text-ink">上传一张真实头像</h2>
          <p className="font-body text-sm leading-6 text-black/60">先放一张清晰、正脸、自然的头像，推荐卡片会优先展示这一张。</p>
        </div>
        <div className="space-y-4">
          <label
            className="flex cursor-pointer items-center justify-center rounded-[1.5rem] border border-dashed border-black/15 bg-[#fffaf5] px-5 py-10 font-body text-sm text-black/60 transition hover:border-ember hover:text-ember"
            htmlFor="avatar-upload"
          >
            上传头像
          </label>
          <input
            accept="image/*"
            className="sr-only"
            id="avatar-upload"
            type="file"
            onChange={(event) => handleAvatarUpload(event.target.files?.[0] ?? null)}
          />
          {media[0]?.url ? (
            <div className="space-y-3">
              <Image
                alt="头像预览"
                className="h-44 w-44 rounded-[1.5rem] object-cover"
                height={176}
                src={media[0].url}
                unoptimized
                width={176}
              />
              <p className="font-body text-sm text-ember">已选择 1 张头像，保存后将作为推荐卡主图。</p>
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  if (isLoading) {
    return <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 font-body text-sm text-black/60">{message}</div>;
  }

  if (!profile || !preference) {
    return <div className="rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-8 font-body text-sm text-ember">{message}</div>;
  }

  return (
    <div className="space-y-5">
      <div className="rounded-[1.5rem] border border-[#edd8cf] bg-[#fff7f1] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">Profile Onboarding</p>
            <p className="mt-2 font-body text-sm font-semibold text-ink">{stepEncouragement[currentStep]}</p>
          </div>
          <div className="rounded-full bg-white px-4 py-2 font-body text-sm text-black/60">
            预计还需 {Math.max(totalSteps - currentStep - 1, 0)} 步
          </div>
        </div>
      </div>
      {renderCurrentStep()}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-black/10 bg-white p-4">
        <div className="space-y-1">
          <p className="font-body text-sm text-black/60">资料会在最后一步统一保存，当前问答会一直保留在本页。</p>
          <p className="font-body text-sm text-ember">
            当前资料：{selectedCity || "未选择"} · {selectedOccupation || "未填写"} · {selectedEducation || "未填写"} ·{" "}
            {selectedHeight ? `${selectedHeight}cm` : "身高未填"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {currentStep > 0 ? (
            <button
              className="rounded-full border border-black/10 px-4 py-3 font-body text-sm font-semibold text-ink"
              type="button"
              onClick={handleBack}
            >
              上一题
            </button>
          ) : null}
          {currentStep < totalSteps - 1 ? (
            <button
              className="rounded-full bg-ink px-4 py-3 font-body text-sm font-semibold text-sand disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!canMoveForward()}
              type="button"
              onClick={handleNext}
            >
              下一题
            </button>
          ) : (
            <button
              className="rounded-full bg-ink px-4 py-3 font-body text-sm font-semibold text-sand disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSaving || !canMoveForward()}
              type="button"
              onClick={handleSave}
            >
              {isSaving ? "保存中..." : "保存并进入推荐页"}
            </button>
          )}
        </div>
      </div>
      <p className="rounded-2xl bg-[#f8efe8] px-4 py-3 font-body text-sm text-ember">{message}</p>
    </div>
  );
}
