import React, { memo, useState, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Modal, ScrollView, Dimensions, SafeAreaView } from "react-native";
import { colors, darkColors, spacing, radius, typography, shadows } from "../styles/theme";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useExchangeRate } from "../contexts/ExchangeRateContext";
import BrandChip from "./BrandChip";

function MaterialCard({ material: initialMaterial, quantity, onQuantityChange, allMaterials = [], onSelectItem = () => { }, onOpenEstimation = undefined, autoOpenMaterialId = null, clearAutoOpen = undefined, isFeatured = false }) {
    const { lang, t, isRTL } = useLanguage();
    const { isDark } = useTheme();
    const tc = isDark ? darkColors : colors;
    const { rate } = useExchangeRate();
    const [isImageModalVisible, setIsImageModalVisible] = useState(false);
    const [currentMaterial, setCurrentMaterial] = useState(initialMaterial);
    const scrollRef = useRef(null);

    if (currentMaterial.id !== initialMaterial.id) {
        setCurrentMaterial(initialMaterial);
    }

    useEffect(() => {
        if (autoOpenMaterialId === initialMaterial.id) {
            setIsImageModalVisible(true);
            setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), 50);
            if (clearAutoOpen) clearAutoOpen();
        }
    }, [autoOpenMaterialId, initialMaterial.id, clearAutoOpen]);

    const material = currentMaterial;

    const name = lang === "ar" ? material.nameEN : lang === "ku" ? material.nameKU : material.nameEN;
    const category = lang === "ar" ? material.categoryEN : lang === "ku" ? material.categoryKU : material.categoryEN;
    const unitLabel = lang === "ar" ? material.unitEN : lang === "ku" ? material.unitKU : material.unitEN;
    const priceIQD = rate ? Math.round(material.basePrice * rate) : 0;
    const subtotal = priceIQD * (quantity || 0);

    const recommendations = allMaterials
        .filter(m => m.id !== material.id && m.categoryEN === material.categoryEN)
        .sort((a, b) => {
            const priceCompare = a.basePrice - b.basePrice;
            if (priceCompare !== 0) return priceCompare;
            if (material.categoryEN === "Insulation" || material.categoryEN === "Masonry") {
                return a.thermalConductivity - b.thermalConductivity;
            }
            return 0;
        })
        .slice(0, 3);

    const formatNumber = (num) => num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    const increment = () => onQuantityChange(material.id, (quantity || 0) + 1);
    const decrement = () => { if ((quantity || 0) > 0) onQuantityChange(material.id, quantity - 1); };

    const getEstimationCategory = (mat) => {
        const cat = mat.categoryEN || "";
        const matName = (mat.nameEN || "").toLowerCase();
        if (cat === "Concrete") return "concrete";
        if (cat === "Paint & Coatings") return "paint";
        if (cat === "Steel & Rebar") return "rebar";
        if (cat === "Flooring & Finishes" && (matName.includes("tile") || matName.includes("ceramic") || matName.includes("porcelain"))) return "tile";
        if (cat === "Plaster & Bonding") return "plaster";
        if (cat === "Masonry") { if (matName.includes("brick")) return "brick"; return "block"; }
        return null;
    };

    const estCat = getEstimationCategory(material);
    const hasQuantity = quantity > 0;

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: tc.card, borderColor: hasQuantity ? colors.accent : tc.cardBorder }, hasQuantity && styles.cardActive]}
            activeOpacity={0.88}
            onPress={() => {
                setIsImageModalVisible(true);
                setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), 50);
            }}
        >
            {/* ─── DETAIL MODAL ─── */}
            <Modal
                visible={isImageModalVisible}
                transparent={true}
                animationType="slide"
                onShow={() => setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), 100)}
                onRequestClose={() => { setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); }}
            >
                <View style={styles.imageModalOverlay}>
                    <TouchableOpacity style={styles.imageModalCloseArea} activeOpacity={1} onPress={() => { setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); }} />
                    <SafeAreaView style={styles.imageModalContent}>
                        <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} bounces={false} keyboardShouldPersistTaps="handled">
                            {/* Close Button */}
                            <TouchableOpacity
                                style={[styles.imageModalCloseButton, isRTL ? { left: 12, right: undefined } : { right: 12, left: undefined }]}
                                onPress={() => { setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); }}
                            >
                                <Text style={styles.imageModalCloseText}>✕</Text>
                            </TouchableOpacity>

                            {/* Large Image */}
                            {material.image && (
                                <Image
                                    source={typeof material.image === 'string' ? { uri: material.image } : material.image}
                                    style={styles.largePreviewImage}
                                    resizeMode="cover"
                                />
                            )}

                            <View style={styles.previewDetailContainer}>
                                {/* Header: Category + Price */}
                                <View style={[styles.previewHeader, isRTL && styles.rowRTL]}>
                                    <View style={styles.previewCategoryBadge}>
                                        <Text style={styles.previewCategoryText}>{category}</Text>
                                    </View>
                                    <Text style={styles.previewPriceText}>{formatNumber(priceIQD)} {t("currency")}</Text>
                                </View>

                                {/* Name + Unit */}
                                <Text style={[styles.previewImageName, isRTL && styles.textRTL]}>{name}</Text>
                                <Text style={[styles.previewUnitText, isRTL && styles.textRTL]}>{unitLabel}</Text>

                                {/* USD Price */}
                                <View style={[styles.usdRow, isRTL && styles.rowRTL]}>
                                    <Text style={styles.usdLabel}>{lang === "ku" ? "نرخی دۆلار:" : lang === "ar" ? "السعر بالدولار:" : "USD Price:"}</Text>
                                    <Text style={styles.usdValue}>${material.basePrice}</Text>
                                </View>

                                {/* Specs Grid */}
                                <View style={[styles.previewSpecsGrid, isRTL && styles.previewSpecsGridRTL]}>
                                    <View style={styles.previewSpecBox}>
                                        <Text style={styles.previewSpecLabel}>{t("thermalValue")}</Text>
                                        <Text style={styles.previewSpecValue}>{material.thermalConductivity} W/m·K</Text>
                                    </View>
                                    <View style={styles.previewSpecBox}>
                                        <Text style={styles.previewSpecLabel}>{t("weight")}</Text>
                                        <Text style={styles.previewSpecValue}>{formatNumber(material.weight)} kg/m³</Text>
                                    </View>
                                </View>

                                {/* Description */}
                                {(material.descEN || material.descKU) && (
                                    <View style={styles.descBox}>
                                        <Text style={[styles.descText, isRTL && styles.textRTL]}>
                                            {lang === "ku" ? material.descKU : lang === "ar" ? material.descEN : material.descEN}
                                        </Text>
                                    </View>
                                )}

                                {/* Brands */}
                                {material.localBrands && material.localBrands.length > 0 && (
                                    <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={styles.previewBrandsBox}>
                                        <Text style={[styles.previewBrandsTitle, isRTL && styles.textRTL]}>
                                            {lang === "ar" ? "العلامات التجارية والتوفر:" : lang === "ku" ? "براند و بەردەستبوون:" : "Brands & Availability:"}
                                        </Text>
                                        <View style={[styles.previewBrandsWrap, isRTL && styles.rowRTL]}>
                                            {material.localBrands.map((brand, i) => (
                                                <BrandChip key={i} brand={brand} />
                                            ))}
                                        </View>
                                    </TouchableOpacity>
                                )}

                                {/* Quantity Control in Modal */}
                                <View style={styles.modalQtySection}>
                                    <Text style={[styles.modalQtyLabel, isRTL && styles.textRTL]}>
                                        {lang === "ku" ? "دیاریکردنی ژمارە:" : lang === "ar" ? "تحديد الكمية:" : "Set Quantity:"}
                                    </Text>
                                    <View style={[styles.modalQtyControls, isRTL && styles.rowRTL]}>
                                        <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnMinus]} onPress={decrement} activeOpacity={0.7}>
                                            <Text style={styles.qtyBtnText}>−</Text>
                                        </TouchableOpacity>
                                        <TextInput
                                            style={styles.qtyInput}
                                            value={quantity ? String(quantity) : ""}
                                            onChangeText={(text) => { const num = parseInt(text) || 0; onQuantityChange(material.id, num); }}
                                            keyboardType="number-pad"
                                            placeholder="0"
                                            placeholderTextColor={colors.mediumGray}
                                        />
                                        <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnPlus]} onPress={increment} activeOpacity={0.7}>
                                            <Text style={[styles.qtyBtnText, styles.qtyBtnPlusText]}>+</Text>
                                        </TouchableOpacity>
                                    </View>
                                    {hasQuantity && (
                                        <Text style={styles.modalSubtotal}>
                                            {lang === "ku" ? "کۆی گشتی:" : lang === "ar" ? "المجموع:" : "Subtotal:"} {formatNumber(subtotal)} {t("currency")}
                                        </Text>
                                    )}
                                </View>

                                {/* Add to List Button */}
                                <TouchableOpacity
                                    style={styles.previewAddBtn}
                                    onPress={() => { increment(); setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); }}
                                >
                                    <Text style={styles.previewAddBtnText}>
                                        {lang === "ar" ? "إضافة إلى القائمة ✓" : lang === "ku" ? "زیادکردن بۆ لیست ✓" : "Add to Cost List ✓"}
                                    </Text>
                                </TouchableOpacity>

                                {/* Estimation Button */}
                                {estCat && onOpenEstimation && (
                                    <TouchableOpacity
                                        style={styles.previewEstBtn}
                                        onPress={() => { setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); onOpenEstimation(estCat); }}
                                    >
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={styles.previewEstBtnText}>{lang === "ar" ? "حاسبة التقدير" : lang === "ku" ? "ژمێرەری خەمڵاندن - زەرعە" : "Open Estimator"}</Text>
                                            <Text style={[styles.previewEstBtnIcon, isRTL && { marginRight: 8, marginLeft: 0 }]}>📐</Text>
                                        </View>
                                    </TouchableOpacity>
                                )}

                                {/* Recommendations */}
                                {recommendations.length > 0 && (
                                    <View style={styles.recSection}>
                                        <Text style={[styles.recLabel, isRTL && styles.textRTL]}>
                                            {lang === "ar" ? "توصيات (أفضل أو أرخص)" : lang === "ku" ? "پێشنیارەکان (باشتر یان هەرزانتر)" : "Recommendations"}
                                        </Text>
                                        {recommendations.map((rec) => {
                                            const recName = lang === "ar" ? rec.nameEN : lang === "ku" ? rec.nameKU : rec.nameEN;
                                            const recPrice = rate ? Math.round(rec.basePrice * rate) : 0;
                                            const isCheaper = rec.basePrice < material.basePrice;
                                            const isBetterThermal = rec.thermalConductivity < material.thermalConductivity;
                                            return (
                                                <TouchableOpacity
                                                    key={rec.id}
                                                    style={[styles.recItem, isRTL && styles.rowRTL]}
                                                    onPress={() => { setIsImageModalVisible(false); setCurrentMaterial(initialMaterial); onSelectItem(rec.id); }}
                                                >
                                                    <View style={styles.recTextContainer}>
                                                        <Text style={[styles.recName, isRTL && styles.textRTL]}>{recName}</Text>
                                                        <View style={[styles.tagRow, isRTL && styles.rowRTL]}>
                                                            {isCheaper && <View style={styles.cheaperTag}><Text style={styles.tagText}>{lang === "ar" ? "أرخص" : lang === "ku" ? "هەرزانتر" : "Cheaper"}</Text></View>}
                                                            {isBetterThermal && (category === "Insulation" || category === "Masonry") && <View style={styles.betterTag}><Text style={styles.tagText}>{lang === "ar" ? "أفضل" : lang === "ku" ? "کاراتر" : "Better"}</Text></View>}
                                                        </View>
                                                    </View>
                                                    <Text style={styles.recPrice}>{formatNumber(recPrice)} IQD</Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}
                            </View>
                        </ScrollView>
                    </SafeAreaView>
                </View>
            </Modal>

            {/* ─── LIST CARD VIEW (SIMPLE & CLEAN) ─── */}
            <View style={[styles.cardInner, isRTL && styles.cardInnerRTL, isFeatured && styles.cardInnerFeatured]}>
                {/* Material Image */}
                {material.image && (
                    <View style={[styles.imageContainer, isFeatured && styles.imageContainerFeatured]}>
                        <Image
                            source={typeof material.image === 'string' ? { uri: material.image } : material.image}
                            style={styles.thumbnail}
                            resizeMode="cover"
                        />
                    </View>
                )}

                {/* Text Info */}
                <View style={[styles.infoContainer, isRTL && styles.infoContainerRTL, isFeatured && styles.infoContainerFeatured]}>
                    <View style={styles.topInfoRow}>
                        {/* Category Badge */}
                        <View style={[styles.categoryBadge, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
                            <Text style={styles.categoryText}>{category}</Text>
                        </View>
                    </View>

                    {/* Material Name */}
                    <Text style={[styles.name, { color: tc.charcoal }, isRTL && styles.textRTL, isFeatured && styles.nameFeatured]} numberOfLines={2}>
                        {name}
                    </Text>

                    {/* Unit */}
                    <Text style={[styles.unitLabel, isRTL && styles.textRTL]} numberOfLines={1}>
                        {unitLabel}
                    </Text>

                    {/* Price & Qty Row for Featured */}
                    {isFeatured ? (
                        <View style={[styles.featuredBottomRow, isRTL && styles.priceRowRTL]}>
                            <View style={[styles.priceRow, isRTL && styles.priceRowRTL]}>
                                <Text style={[styles.priceIQD, styles.priceIQDFeatured]}>{formatNumber(priceIQD)} <Text style={styles.priceCurrency}>{t("currency")}</Text></Text>
                                <Text style={styles.priceUSD}>${material.basePrice}</Text>
                            </View>
                            {/* Quantity Controls — featured right side */}
                            <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={[styles.qtyColumn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                                {hasQuantity && (
                                    <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnMinus]} onPress={decrement} activeOpacity={0.7}>
                                        <Text style={styles.qtyBtnText}>−</Text>
                                    </TouchableOpacity>
                                )}
                                {hasQuantity && (
                                    <Text style={[styles.qtyCount, { paddingHorizontal: 12 }]}>{quantity}</Text>
                                )}
                                <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnPlus]} onPress={increment} activeOpacity={0.7}>
                                    <Text style={[styles.qtyBtnText, styles.qtyBtnPlusText]}>+</Text>
                                </TouchableOpacity>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={[styles.priceRow, isRTL && styles.priceRowRTL]}>
                            <Text style={styles.priceIQD}>{formatNumber(priceIQD)} <Text style={styles.priceCurrency}>{t("currency")}</Text></Text>
                            <Text style={styles.priceUSD}>${material.basePrice}</Text>
                        </View>
                    )}
                </View>

                {/* Quantity Controls — right side for NORMAL card */}
                {!isFeatured && (
                    <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={styles.qtyColumn}>
                        <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnPlus]} onPress={increment} activeOpacity={0.7}>
                            <Text style={[styles.qtyBtnText, styles.qtyBtnPlusText]}>+</Text>
                        </TouchableOpacity>
                        {hasQuantity && (
                            <Text style={styles.qtyCount}>{quantity}</Text>
                        )}
                        {hasQuantity && (
                            <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnMinus]} onPress={decrement} activeOpacity={0.7}>
                                <Text style={styles.qtyBtnText}>−</Text>
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>
                )}
            </View>

            {/* Active Indicator Bar */}
            {hasQuantity && (
                <View style={[styles.activeBar, isRTL ? { left: undefined, right: 0 } : { right: undefined, left: 0 }]} />
            )}
        </TouchableOpacity>
    );
}

export default memo(MaterialCard);

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        marginHorizontal: spacing.lg,
        marginBottom: spacing.sm,
        borderWidth: 1,
        ...shadows.card,
        overflow: 'hidden',
        position: 'relative',
    },
    cardActive: {
        borderWidth: 1.5,
    },
    activeBar: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: colors.accent,
        borderRadius: 4,
    },
    cardInner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        gap: spacing.md,
    },
    cardInnerFeatured: {
        flexDirection: 'column',
        alignItems: 'stretch',
        padding: 0,
        gap: 0,
    },
    cardInnerRTL: {
        flexDirection: 'row-reverse',
    },
    imageContainer: {
        width: 80,
        height: 80,
        borderRadius: radius.md,
        overflow: 'hidden',
        flexShrink: 0,
    },
    imageContainerFeatured: {
        width: '100%',
        height: 180,
        borderRadius: 0,
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    infoContainer: {
        flex: 1,
        gap: 3,
    },
    infoContainerFeatured: {
        padding: spacing.md,
        gap: 6,
    },
    infoContainerRTL: {
        alignItems: 'flex-end',
    },
    topInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    categoryBadge: {
        backgroundColor: colors.searchBg,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: radius.sm,
    },
    categoryText: {
        fontSize: 10,
        color: colors.darkGray,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        fontWeight: '600',
    },
    name: {
        fontSize: 15,
        fontWeight: '700',
        lineHeight: 20,
    },
    nameFeatured: {
        fontSize: 18,
        lineHeight: 24,
        marginBottom: 2,
    },
    textRTL: { textAlign: 'right' },
    unitLabel: {
        fontSize: 12,
        color: colors.mediumGray,
    },
    featuredBottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 6,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 2,
    },
    priceRowRTL: {
        flexDirection: 'row-reverse',
    },
    priceIQD: {
        fontSize: 15,
        fontWeight: '800',
        color: '#059669',
    },
    priceIQDFeatured: {
        fontSize: 18,
    },
    priceCurrency: {
        fontSize: 11,
        fontWeight: '700',
    },
    priceUSD: {
        fontSize: 12,
        color: colors.mediumGray,
        fontWeight: '600',
    },
    qtyColumn: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        minWidth: 40,
        flexShrink: 0,
    },
    qtyCount: {
        fontSize: 16,
        fontWeight: '800',
        color: colors.accent,
        textAlign: 'center',
    },
    qtyBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: radius.sm,
    },
    qtyBtnMinus: {
        backgroundColor: colors.lightGray,
    },
    qtyBtnPlus: {
        backgroundColor: colors.accent,
    },
    qtyBtnText: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.darkGray,
        lineHeight: 24,
    },
    qtyBtnPlusText: {
        color: colors.white,
    },

    // ─── MODAL STYLES ───
    imageModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(10, 22, 40, 0.75)',
        justifyContent: 'flex-end',
    },
    imageModalCloseArea: {
        position: 'absolute',
        top: 0, bottom: 0, left: 0, right: 0,
    },
    imageModalContent: {
        width: '100%',
        maxHeight: Math.round(Dimensions.get('window').height * 0.9),
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
        ...shadows.cardLifted,
    },
    imageModalCloseButton: {
        position: 'absolute',
        top: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        ...shadows.card,
    },
    imageModalCloseText: {
        fontSize: 16,
        color: colors.darkGray,
        fontWeight: 'bold',
    },
    largePreviewImage: {
        width: '100%',
        height: 220,
    },
    previewDetailContainer: {
        padding: spacing.lg,
    },
    previewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    rowRTL: { flexDirection: 'row-reverse' },
    previewCategoryBadge: {
        backgroundColor: colors.searchBg,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.sm,
    },
    previewCategoryText: {
        fontSize: 11,
        color: colors.mediumGray,
        textTransform: 'uppercase',
        fontWeight: '700',
    },
    previewPriceText: {
        fontSize: 18,
        color: colors.primary,
        fontWeight: '800',
    },
    previewImageName: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.charcoal,
        marginBottom: 4,
        lineHeight: 26,
    },
    previewUnitText: {
        fontSize: 13,
        color: colors.mediumGray,
        marginBottom: 8,
    },
    usdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: spacing.md,
        backgroundColor: colors.offWhite,
        padding: 10,
        borderRadius: radius.md,
    },
    usdLabel: {
        fontSize: 13,
        color: colors.mediumGray,
        fontWeight: '600',
    },
    usdValue: {
        fontSize: 15,
        color: '#059669',
        fontWeight: '800',
    },
    previewSpecsGrid: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    previewSpecsGridRTL: { flexDirection: 'row-reverse' },
    previewSpecBox: {
        flex: 1,
        backgroundColor: colors.offWhite,
        padding: spacing.sm,
        borderRadius: radius.md,
        alignItems: 'center',
    },
    previewSpecLabel: {
        fontSize: 10,
        color: colors.mediumGray,
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        fontWeight: '600',
    },
    previewSpecValue: {
        fontSize: 13,
        color: colors.charcoal,
        fontWeight: '700',
        textAlign: 'center',
    },
    descBox: {
        backgroundColor: colors.offWhite,
        padding: spacing.md,
        borderRadius: radius.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.cardBorder,
    },
    descText: {
        fontSize: 13,
        color: colors.darkGray,
        lineHeight: 20,
    },
    previewBrandsBox: {
        marginBottom: spacing.md,
        padding: spacing.md,
        backgroundColor: colors.offWhite,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.cardBorder,
    },
    previewBrandsTitle: {
        fontSize: 11,
        color: colors.mediumGray,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: spacing.sm,
        fontWeight: '800',
    },
    previewBrandsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    // Quantity in Modal
    modalQtySection: {
        marginBottom: spacing.md,
    },
    modalQtyLabel: {
        fontSize: 13,
        color: colors.mediumGray,
        fontWeight: '600',
        marginBottom: 8,
    },
    modalQtyControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 0,
        backgroundColor: colors.offWhite,
        borderRadius: radius.md,
        overflow: 'hidden',
        alignSelf: 'flex-start',
    },
    qtyInput: {
        width: 60,
        height: 44,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        color: colors.charcoal,
        backgroundColor: colors.white,
    },
    modalSubtotal: {
        marginTop: 8,
        fontSize: 14,
        fontWeight: '700',
        color: colors.accent,
    },
    previewAddBtn: {
        backgroundColor: colors.accent,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        alignItems: 'center',
        marginBottom: spacing.sm,
        ...shadows.card,
    },
    previewAddBtnText: {
        fontSize: 16,
        color: colors.white,
        fontWeight: '700',
    },
    previewEstBtn: {
        backgroundColor: '#162544',
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        alignItems: 'center',
        marginBottom: spacing.sm,
        ...shadows.card,
    },
    previewEstBtnText: {
        fontSize: 16,
        color: colors.white,
        fontWeight: '700',
    },
    previewEstBtnIcon: {
        fontSize: 18,
        marginLeft: 8,
        color: colors.white,
    },
    recSection: {
        marginTop: spacing.lg,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.cardBorder,
    },
    recLabel: {
        fontSize: 11,
        color: colors.mediumGray,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginBottom: spacing.sm,
        fontWeight: '700',
    },
    recItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.offWhite,
        padding: spacing.sm,
        borderRadius: radius.md,
        marginBottom: spacing.xs,
    },
    recTextContainer: { flex: 1 },
    recName: {
        fontSize: 13,
        color: colors.charcoal,
        fontWeight: '600',
    },
    recPrice: {
        fontSize: 13,
        color: colors.accent,
        fontWeight: '700',
    },
    tagRow: {
        flexDirection: 'row',
        marginTop: 4,
        gap: 6,
    },
    cheaperTag: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    betterTag: {
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    tagText: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.darkGray,
    },
});
