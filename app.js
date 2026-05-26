const messageInput = document.querySelector("#messageInput");
const generateBtn = document.querySelector("#generateBtn");
const clearBtn = document.querySelector("#clearBtn");
const replyCards = document.querySelector("#replyCards");
const readout = document.querySelector("#readout");
const template = document.querySelector("#replyTemplate");
const askQuestion = document.querySelector("#askQuestion");
const moveForward = document.querySelector("#moveForward");

const state = {
  stage: "new",
  tone: "gentle",
};

const stageCopy = {
  new: {
    distance: "保持一点轻松感",
    invite: "这周找个不用赶时间的下午喝杯东西？聊得舒服就好。",
  },
  warm: {
    distance: "多给一点情绪回应",
    invite: "我想见你一面，把这段聊天延长到现实里，可以吗？",
  },
  dating: {
    distance: "更明确地表达在意",
    invite: "下次见面我来安排，你只负责带上好心情。",
  },
};

const toneCopy = {
  gentle: {
    label: "温柔接住",
    prefix: "听起来你今天真的不容易。",
    bridge: "先别急着硬撑，慢慢来就好。",
  },
  playful: {
    label: "轻松有趣",
    prefix: "收到，今天的你需要被温柔充电。",
    bridge: "我先把打扰音量调低一点。",
  },
  direct: {
    label: "真诚推进",
    prefix: "我懂你的意思，也挺在意你现在的感受。",
    bridge: "我不想随便敷衍你，所以认真回你。",
  },
};

const intentRules = [
  {
    name: "疲惫",
    test: /累|烦|崩|不想|压力|困|emo|难受|加班|心累/,
    empathy: "你可以先休息，我在，不用马上表现得很有精神。",
    question: "今天最消耗你的那件事是什么？想说我就听着。",
  },
  {
    name: "开心",
    test: /开心|好玩|哈哈|笑死|不错|喜欢|期待|顺利/,
    empathy: "看你这么开心，我也被带得心情很好。",
    question: "这个快乐能不能给我展开讲讲？我想听细节。",
  },
  {
    name: "冷淡",
    test: /哦|嗯|随便|不知道|再说|还行|没事/,
    empathy: "那我先不追着你问，给你一点舒服的空间。",
    question: "等你想聊的时候，我想听你今天真实的状态。",
  },
  {
    name: "试探",
    test: /你觉得|你会不会|真的吗|是不是|为什么|在干嘛/,
    empathy: "你这么问，我会认真答，不跟你打太极。",
    question: "你更想听我的真实想法，还是想让我先哄哄你？",
  },
  {
    name: "日常",
    test: /.*/,
    empathy: "我喜欢你愿意把这些小事告诉我，感觉离你的生活近了一点。",
    question: "那你现在是想被陪着聊会儿，还是想安静一下？",
  },
];

function bindSegmented(groupId, key) {
  const group = document.querySelector(`#${groupId}`);
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");
    if (!button) return;
    state[key] = button.dataset.value;
    group.querySelectorAll("button").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
  });
}

function analyzeMessage(text) {
  const compact = text.trim();
  return intentRules.find((rule) => rule.test.test(compact)) || intentRules.at(-1);
}

function buildReplies(text) {
  const intent = analyzeMessage(text);
  const tone = toneCopy[state.tone];
  const stage = stageCopy[state.stage];
  const question = askQuestion.checked ? intent.question : "";
  const invite = moveForward.checked ? stage.invite : "";

  return [
    {
      label: tone.label,
      text: joinReply([tone.prefix, intent.empathy, question]),
    },
    {
      label: "自然接话",
      text: joinReply([
        intent.empathy,
        `我会${stage.distance}，不把聊天变成压力。`,
        question,
      ]),
    },
    {
      label: moveForward.checked ? "推进见面" : "暧昧升温",
      text: joinReply([
        tone.bridge,
        rewriteWithReference(text, intent.name),
        invite || "你不用马上回我，我只是想让你知道，我有在认真听你说话。",
      ]),
    },
  ];
}

function rewriteWithReference(text, intentName) {
  const short = text.trim().replace(/\s+/g, " ").slice(0, 34);
  if (intentName === "日常") {
    return `你刚说“${short}”，我第一反应是想顺着你多聊两句。`;
  }
  return `你刚说“${short}”，我感觉重点不是这句话本身，是你现在需要被理解。`;
}

function joinReply(parts) {
  return parts.filter(Boolean).join(" ");
}

function renderReplies(replies) {
  replyCards.innerHTML = "";
  replies.forEach((reply) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".badge").textContent = reply.label;
    node.querySelector(".reply-text").textContent = reply.text;
    node.querySelector(".copy-button").addEventListener("click", async (event) => {
      await copyText(reply.text);
      event.currentTarget.textContent = "已复制";
      setTimeout(() => {
        event.currentTarget.textContent = "复制";
      }, 1200);
    });
    replyCards.appendChild(node);
  });
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  document.execCommand("copy");
  helper.remove();
}

function renderEmpty() {
  replyCards.innerHTML = '<div class="empty-state">粘贴对方消息后，点击生成回复。</div>';
}

generateBtn.addEventListener("click", () => {
  const text = messageInput.value.trim();
  if (!text) {
    readout.textContent = "先把对方的话粘进来。";
    renderEmpty();
    messageInput.focus();
    return;
  }

  const intent = analyzeMessage(text);
  readout.textContent = `我判断这句话偏“${intent.name}”，下面是 3 条可选回复。`;
  renderReplies(buildReplies(text));
});

clearBtn.addEventListener("click", () => {
  messageInput.value = "";
  readout.textContent = "输入一句话后，我会给你 3 种回复。";
  renderEmpty();
  messageInput.focus();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

bindSegmented("stageGroup", "stage");
bindSegmented("toneGroup", "tone");
renderEmpty();
