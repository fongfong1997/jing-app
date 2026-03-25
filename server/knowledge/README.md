# Bazi Agent Knowledge Sources

这个目录预留给八字 Agent 的知识源接入。

建议按下面的文件名放入经过授权或可合法使用的文本源：

- `qiong_tong_bao_jian.txt`
- `di_tian_sui.txt`
- `san_ming_tong_hui.txt`
- `ba_zi_ti_yao.txt`
- `yuan_hai_zi_ping.txt`
- `shen_feng_tong_kao.txt`

建议的处理顺序：

1. 先准备可检索的纯文本，保留章节标题。
2. 再按章节或小节切块，建立 `source_id / title / content / tags` 结构。
3. Agent 在回答时先判定“排盘精度问题”还是“解盘问题”。
4. 只有在确实命中相关章节时，才引用对应知识块做解释。
5. 若知识块缺失，必须回退到方法论说明，不能伪造经典原文。

关于问真排盘参考：

- 当前代码里已经把“真太阳时、早晚子时、节气换月、出生地经度、交运规则”作为优先校准项。
- 后续如果要继续贴近问真风格，应优先补齐排盘参数层，而不是先堆解读文案。
